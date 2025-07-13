-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enum types
CREATE TYPE booking_status AS ENUM ('pending_confirmation', 'confirmed', 'cancelled', 'completed');
CREATE TYPE invoice_status AS ENUM ('draft', 'sent', 'paid');

-- Services table
CREATE TABLE services (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    duration_minutes INTEGER NOT NULL,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Customers table
CREATE TABLE customers (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    total_visits INTEGER DEFAULT 0,
    total_spent DECIMAL(10,2) DEFAULT 0
);

-- Bookings table
CREATE TABLE bookings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    services TEXT[] NOT NULL, -- Array of service names
    preferred_date DATE NOT NULL,
    preferred_time TIME NOT NULL,
    status booking_status DEFAULT 'pending_confirmation',
    reminder_sent BOOLEAN DEFAULT false,
    notes TEXT,
    customer_id UUID REFERENCES customers(id)
);

-- Invoices table
CREATE TABLE invoices (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    booking_id UUID REFERENCES bookings(id),
    customer_id UUID REFERENCES customers(id) NOT NULL,
    items JSONB NOT NULL, -- Array of {service_id, service_name, price, quantity}
    subtotal DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(10,2) NOT NULL,
    status invoice_status DEFAULT 'draft',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    paid_at TIMESTAMP WITH TIME ZONE
);

-- Insert default services
INSERT INTO services (name, description, price, duration_minutes) VALUES
('Classic Haircut', 'Traditional scissor cut with styling', 25.00, 30),
('Buzz Cut', 'Clean, precise clipper cut', 20.00, 20),
('Beard Trim', 'Professional beard shaping and styling', 15.00, 20),
('Hot Towel Shave', 'Luxurious straight razor shave experience', 35.00, 45),
('Hair Wash & Style', 'Shampoo, conditioning, and styling', 18.00, 25),
('Full Service', 'Haircut, beard trim, and styling', 40.00, 60);

-- Create indexes for better performance
CREATE INDEX idx_bookings_email ON bookings(email);
CREATE INDEX idx_bookings_date ON bookings(preferred_date);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_invoices_customer_id ON invoices(customer_id);
CREATE INDEX idx_invoices_status ON invoices(status);

-- Row Level Security (RLS) policies
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;

-- Public read access to services
CREATE POLICY "Services are viewable by everyone" ON services
    FOR SELECT USING (true);

-- Bookings policies - customers can only see their own bookings
CREATE POLICY "Users can view own bookings" ON bookings
    FOR SELECT USING (true); -- For now, allow all access for admin

CREATE POLICY "Users can insert bookings" ON bookings
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update own bookings" ON bookings
    FOR UPDATE USING (true);

-- Customers policies
CREATE POLICY "Users can view customers" ON customers
    FOR SELECT USING (true);

CREATE POLICY "Users can insert customers" ON customers
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update customers" ON customers
    FOR UPDATE USING (true);

-- Invoices policies
CREATE POLICY "Users can view invoices" ON invoices
    FOR SELECT USING (true);

CREATE POLICY "Users can insert invoices" ON invoices
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update invoices" ON invoices
    FOR UPDATE USING (true);

-- Function to automatically create/update customer from booking
CREATE OR REPLACE FUNCTION handle_new_booking()
RETURNS TRIGGER AS $$
BEGIN
    -- Insert or update customer
    INSERT INTO customers (full_name, email, phone, total_visits, total_spent)
    VALUES (NEW.full_name, NEW.email, NEW.phone, 1, 0)
    ON CONFLICT (email) 
    DO UPDATE SET 
        full_name = NEW.full_name,
        phone = NEW.phone,
        total_visits = customers.total_visits + 1;
    
    -- Set customer_id in booking
    NEW.customer_id = (SELECT id FROM customers WHERE email = NEW.email);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for new bookings
CREATE TRIGGER on_booking_created
    BEFORE INSERT ON bookings
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_booking();

-- Function to update customer total spent when invoice is paid
CREATE OR REPLACE FUNCTION handle_invoice_payment()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'paid' AND OLD.status != 'paid' THEN
        UPDATE customers 
        SET total_spent = total_spent + NEW.total
        WHERE id = NEW.customer_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for invoice payments
CREATE TRIGGER on_invoice_paid
    AFTER UPDATE ON invoices
    FOR EACH ROW
    EXECUTE FUNCTION handle_invoice_payment(); 