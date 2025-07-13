-- Fix complete_booking function to work with service IDs instead of service names
CREATE OR REPLACE FUNCTION complete_booking(booking_id UUID, discount_amount DECIMAL DEFAULT 0)
RETURNS JSON AS $$
DECLARE
    booking_record RECORD;
    service_record RECORD;
    total_amount DECIMAL := 0;
    service_items JSONB := '[]'::jsonb;
    invoice_id UUID;
    result JSON;
    service_id_text TEXT;
    service_uuid UUID;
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
    
    -- Calculate total amount from services (now using service IDs)
    FOR i IN 1..array_length(booking_record.services, 1) LOOP
        service_id_text := booking_record.services[i];
        
        -- Try to cast to UUID (handle both UUID and string formats)
        BEGIN
            service_uuid := service_id_text::UUID;
            
            -- Look up service by ID (not name)
            SELECT * INTO service_record FROM services 
            WHERE id = service_uuid AND active = true;
            
            IF FOUND THEN
                total_amount := total_amount + service_record.price;
                service_items := service_items || jsonb_build_object(
                    'service_id', service_record.id,
                    'service_name', service_record.name,
                    'price', service_record.price,
                    'quantity', 1
                );
            ELSE
                -- If ID lookup fails, try name lookup for backward compatibility
                SELECT * INTO service_record FROM services 
                WHERE name = service_id_text AND active = true;
                
                IF FOUND THEN
                    total_amount := total_amount + service_record.price;
                    service_items := service_items || jsonb_build_object(
                        'service_id', service_record.id,
                        'service_name', service_record.name,
                        'price', service_record.price,
                        'quantity', 1
                    );
                END IF;
            END IF;
        EXCEPTION
            WHEN invalid_text_representation THEN
                -- If it's not a valid UUID, try name lookup
                SELECT * INTO service_record FROM services 
                WHERE name = service_id_text AND active = true;
                
                IF FOUND THEN
                    total_amount := total_amount + service_record.price;
                    service_items := service_items || jsonb_build_object(
                        'service_id', service_record.id,
                        'service_name', service_record.name,
                        'price', service_record.price,
                        'quantity', 1
                    );
                END IF;
        END;
    END LOOP;
    
    -- Apply discount
    total_amount := total_amount - complete_booking.discount_amount;
    
    -- Ensure total is not negative
    IF total_amount < 0 THEN
        total_amount := 0;
    END IF;
    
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