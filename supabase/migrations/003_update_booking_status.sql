-- Update booking_status enum to only have the 3 required states
-- We need to create a new enum and migrate the data properly

-- First create a temporary enum with the new values
CREATE TYPE booking_status_new AS ENUM ('pending', 'missed', 'completed');

-- Remove the default constraint first
ALTER TABLE bookings ALTER COLUMN status DROP DEFAULT;

-- Update the column to use the new enum with proper value mapping
ALTER TABLE bookings 
ALTER COLUMN status TYPE booking_status_new USING 
  CASE 
    WHEN status::text IN ('pending_confirmation', 'confirmed') THEN 'pending'::booking_status_new
    WHEN status::text = 'cancelled' THEN 'missed'::booking_status_new  
    WHEN status::text = 'completed' THEN 'completed'::booking_status_new
    WHEN status::text = 'missed' THEN 'missed'::booking_status_new
    ELSE 'pending'::booking_status_new
  END;

-- Drop the old enum and rename the new one
DROP TYPE booking_status;
ALTER TYPE booking_status_new RENAME TO booking_status;

-- Set the new default value
ALTER TABLE bookings ALTER COLUMN status SET DEFAULT 'pending';

-- Update the function to automatically mark missed appointments
CREATE OR REPLACE FUNCTION mark_missed_appointments()
RETURNS void AS $$
BEGIN
    -- Update bookings where the appointment date/time has passed and status is still pending
    UPDATE bookings 
    SET status = 'missed' 
    WHERE status = 'pending' 
    AND (preferred_date < CURRENT_DATE 
         OR (preferred_date = CURRENT_DATE AND preferred_time < CURRENT_TIME));
END;
$$ LANGUAGE plpgsql;

-- Update the complete_booking function to work with new status system
CREATE OR REPLACE FUNCTION complete_booking(booking_id UUID, discount_amount DECIMAL DEFAULT 0)
RETURNS JSON AS $$
DECLARE
    booking_record RECORD;
    customer_record RECORD;
    service_record RECORD;
    total_amount DECIMAL := 0;
    service_items JSONB := '[]'::jsonb;
    invoice_id UUID;
    result JSON;
BEGIN
    -- Get booking details
    SELECT * INTO booking_record FROM bookings WHERE id = booking_id;
    
    -- Check if booking exists
    IF NOT FOUND THEN
        RETURN json_build_object('error', 'Booking not found');
    END IF;
    
    -- Check if booking is already completed
    IF booking_record.status = 'completed' THEN
        RETURN json_build_object('error', 'Booking is already completed');
    END IF;
    
    -- Check if booking is not pending (should not complete missed bookings)
    IF booking_record.status != 'pending' THEN
        RETURN json_build_object('error', 'Only pending bookings can be completed');
    END IF;
    
    -- Find or create customer record
    SELECT * INTO customer_record FROM customers WHERE email = booking_record.email;
    
    IF NOT FOUND THEN
        INSERT INTO customers (full_name, email, phone, total_visits, total_spent)
        VALUES (booking_record.full_name, booking_record.email, booking_record.phone, 0, 0)
        RETURNING * INTO customer_record;
    ELSE
        UPDATE customers 
        SET full_name = booking_record.full_name,
            phone = booking_record.phone
        WHERE id = customer_record.id;
    END IF;
    
    -- Link booking to customer
    UPDATE bookings SET customer_id = customer_record.id WHERE id = booking_id;
    
    -- Calculate total amount from services and build items array
    FOR i IN 1..array_length(booking_record.services, 1) LOOP
        SELECT * INTO service_record FROM services 
        WHERE name = booking_record.services[i] AND active = true;
        
        IF FOUND THEN
            total_amount := total_amount + service_record.price;
            service_items := service_items || jsonb_build_object(
                'service_id', service_record.id,
                'service_name', service_record.name,
                'price', service_record.price,
                'quantity', 1
            );
        END IF;
    END LOOP;
    
    -- Apply discount
    total_amount := total_amount - discount_amount;
    
    -- Update booking status to completed
    UPDATE bookings 
    SET status = 'completed', 
        discount_amount = complete_booking.discount_amount
    WHERE id = booking_id;
    
    -- Update customer statistics
    UPDATE customers 
    SET total_visits = total_visits + 1,
        total_spent = total_spent + total_amount
    WHERE id = customer_record.id;
    
    -- Create invoice
    INSERT INTO invoices (
        booking_id, 
        customer_id, 
        items, 
        subtotal, 
        discount_amount, 
        tax_amount, 
        total, 
        status
    ) VALUES (
        booking_id,
        customer_record.id,
        service_items,
        total_amount + complete_booking.discount_amount,
        complete_booking.discount_amount,
        0,
        total_amount,
        'paid'
    ) RETURNING id INTO invoice_id;
    
    -- Return success with invoice ID
    RETURN json_build_object(
        'success', true,
        'invoice_id', invoice_id,
        'total_amount', total_amount,
        'customer_id', customer_record.id
    );
END;
$$ LANGUAGE plpgsql;

-- Drop the existing function first to avoid return type conflicts
DROP FUNCTION IF EXISTS run_missed_appointments_check();

-- Update the scheduled function to run the missed appointments check
CREATE OR REPLACE FUNCTION run_missed_appointments_check()
RETURNS void AS $$
BEGIN
    PERFORM mark_missed_appointments();
END;
$$ LANGUAGE plpgsql;

-- Remove the reminder_sent column as it's no longer needed
ALTER TABLE bookings DROP COLUMN IF EXISTS reminder_sent; 