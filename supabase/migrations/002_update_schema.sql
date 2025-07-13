-- Add 'missed' status to booking_status enum
ALTER TYPE booking_status ADD VALUE 'missed';

-- Add discount_amount to bookings table
ALTER TABLE bookings ADD COLUMN discount_amount DECIMAL(10,2) DEFAULT 0;

-- Create working hours table
CREATE TABLE working_hours (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6), -- 0=Sunday, 1=Monday, etc.
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_closed BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default working hours (Monday to Saturday, 9 AM to 6 PM)
INSERT INTO working_hours (day_of_week, start_time, end_time, is_closed) VALUES
(1, '09:00:00', '18:00:00', false), -- Monday
(2, '09:00:00', '18:00:00', false), -- Tuesday
(3, '09:00:00', '18:00:00', false), -- Wednesday
(4, '09:00:00', '18:00:00', false), -- Thursday
(5, '09:00:00', '18:00:00', false), -- Friday
(6, '09:00:00', '17:00:00', false), -- Saturday
(0, '09:00:00', '17:00:00', true);  -- Sunday (closed)

-- Create index for working hours
CREATE INDEX idx_working_hours_day ON working_hours(day_of_week);

-- Row Level Security for working hours
ALTER TABLE working_hours ENABLE ROW LEVEL SECURITY;

-- Working hours policies
CREATE POLICY "Working hours are viewable by everyone" ON working_hours
    FOR SELECT USING (true);

CREATE POLICY "Working hours can be updated" ON working_hours
    FOR UPDATE USING (true);

CREATE POLICY "Working hours can be inserted" ON working_hours
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Working hours can be deleted" ON working_hours
    FOR DELETE USING (true);

-- Function to automatically mark missed appointments
CREATE OR REPLACE FUNCTION mark_missed_appointments()
RETURNS void AS $$
BEGIN
    UPDATE bookings 
    SET status = 'missed'
    WHERE status = 'pending_confirmation' 
    AND (preferred_date < CURRENT_DATE 
         OR (preferred_date = CURRENT_DATE AND preferred_time < CURRENT_TIME));
END;
$$ LANGUAGE plpgsql;

-- Function to handle booking completion and invoice generation
CREATE OR REPLACE FUNCTION complete_booking(booking_id UUID, discount_amount DECIMAL DEFAULT 0)
RETURNS JSON AS $$
DECLARE
    booking_record RECORD;
    service_record RECORD;
    total_amount DECIMAL := 0;
    service_items JSONB := '[]'::jsonb;
    invoice_id UUID;
    result JSON;
BEGIN
    -- Get booking details
    SELECT * INTO booking_record FROM bookings WHERE id = booking_id;
    
    IF NOT FOUND THEN
        RETURN json_build_object('error', 'Booking not found');
    END IF;
    
    -- Update booking status to completed and set discount
    UPDATE bookings 
    SET status = 'completed', discount_amount = complete_booking.discount_amount
    WHERE id = booking_id;
    
    -- Calculate total amount from services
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
    total_amount := total_amount - complete_booking.discount_amount;
    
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
        booking_record.customer_id,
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
        'total_amount', total_amount
    );
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update missed appointments daily
-- This would typically be run by a cron job or scheduled function
CREATE OR REPLACE FUNCTION run_missed_appointments_check()
RETURNS trigger AS $$
BEGIN
    PERFORM mark_missed_appointments();
    RETURN NULL;
END;
$$ LANGUAGE plpgsql; 