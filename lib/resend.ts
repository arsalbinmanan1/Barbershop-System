import nodemailer from 'nodemailer'

// Create a transporter using SMTP
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })
}

const FROM_EMAIL = process.env.SMTP_FROM_EMAIL || 'noreply@eebarbershop.com'
const FROM_NAME = process.env.SMTP_FROM_NAME || 'E & E Barbershop'
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

export interface EmailTemplateData {
  customerName: string
  appointmentDate: string
  appointmentTime: string
  services: string[]
  confirmationUrl?: string
  cancellationUrl?: string
  invoiceData?: {
    invoiceNumber: string
    items: Array<{
      service: string
      price: number
      quantity: number
    }>
    subtotal: number
    discount: number
    tax: number
    total: number
  }
}

// Email Templates
export const emailTemplates = {
  bookingConfirmation: (data: EmailTemplateData) => ({
    subject: 'Booking Confirmation - E & E Barbershop',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Booking Confirmation</h2>
        <p>Dear ${data.customerName},</p>
        <p>Thank you for booking with E & E Barbershop! Your appointment has been successfully scheduled.</p>
        
        <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Appointment Details</h3>
          <p><strong>Date:</strong> ${data.appointmentDate}</p>
          <p><strong>Time:</strong> ${data.appointmentTime}</p>
          <p><strong>Services:</strong> ${data.services.join(', ')}</p>
        </div>
        
        <p>Please arrive on time for your appointment. If you need to make any changes or have any questions, please contact us directly.</p>
        
        <p>We look forward to seeing you!</p>
        <p><strong>E & E Barbershop Team</strong></p>
      </div>
    `
  }),



  appointmentConfirmed: (data: EmailTemplateData) => ({
    subject: 'Appointment Confirmed - E & E Barbershop',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #22c55e;">Appointment Confirmed ✓</h2>
        <p>Dear ${data.customerName},</p>
        <p>Perfect! Your appointment is confirmed. We look forward to seeing you tomorrow.</p>
        
        <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Appointment Details</h3>
          <p><strong>Date:</strong> ${data.appointmentDate}</p>
          <p><strong>Time:</strong> ${data.appointmentTime}</p>
          <p><strong>Services:</strong> ${data.services.join(', ')}</p>
        </div>
        
        <p>Please arrive 10 minutes early. If you need to make any last-minute changes, please call us directly.</p>
        <p><strong>E & E Barbershop Team</strong></p>
      </div>
    `
  }),

  appointmentCancelled: (data: EmailTemplateData) => ({
    subject: 'Appointment Cancelled - E & E Barbershop',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #ef4444;">Appointment Cancelled</h2>
        <p>Dear ${data.customerName},</p>
        <p>We understand that plans can change. Your appointment for ${data.appointmentDate} at ${data.appointmentTime} has been cancelled.</p>
        
        <p>We'd love to have you visit us another time. Feel free to book a new appointment on our website whenever you're ready.</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${APP_URL}/book" style="background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Book New Appointment</a>
        </div>
        
        <p>Thank you for considering E & E Barbershop!</p>
        <p><strong>E & E Barbershop Team</strong></p>
      </div>
    `
  }),

  invoice: (data: EmailTemplateData) => {
    const invoice = data.invoiceData!
    return {
      subject: `Invoice #${invoice.invoiceNumber} - E & E Barbershop`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Invoice #${invoice.invoiceNumber}</h2>
          <p>Dear ${data.customerName},</p>
          <p>Thank you for your visit to E & E Barbershop! We hope you enjoyed your experience with us. Here's your invoice:</p>
          
          <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Services Provided</h3>
            ${invoice.items.map(item => `
              <div style="display: flex; justify-content: space-between; margin: 10px 0;">
                <span>${item.service} (x${item.quantity})</span>
                <span>$${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            `).join('')}
            
            <hr style="margin: 20px 0;">
            <div style="display: flex; justify-content: space-between;">
              <span>Subtotal:</span>
              <span>$${invoice.subtotal.toFixed(2)}</span>
            </div>
            ${invoice.discount > 0 ? `
              <div style="display: flex; justify-content: space-between; color: #22c55e;">
                <span>Discount:</span>
                <span>-$${invoice.discount.toFixed(2)}</span>
              </div>
            ` : ''}
            <div style="display: flex; justify-content: space-between;">
              <span>Tax:</span>
              <span>$${invoice.tax.toFixed(2)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 18px; margin-top: 10px; padding-top: 10px; border-top: 2px solid #333;">
              <span>Total:</span>
              <span>$${invoice.total.toFixed(2)}</span>
            </div>
          </div>
          
          <p>We appreciate your business and hope to see you again soon!</p>
          <p><strong>E & E Barbershop Team</strong></p>
        </div>
      `
    }
  }
}

// Email sending functions
export async function sendEmail(to: string, template: { subject: string; html: string }) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('SMTP credentials not configured, email not sent:', template.subject)
    return { success: false, error: 'SMTP not configured' }
  }

  try {
    const transporter = createTransporter()
    
    const mailOptions = {
      from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
      to: to,
      subject: template.subject,
      html: template.html,
    }

    const info = await transporter.sendMail(mailOptions)
    
    console.log('Email sent successfully:', info.messageId)
    return { success: true, data: info }
  } catch (error) {
    console.error('Error sending email:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function sendBookingConfirmation(to: string, data: EmailTemplateData) {
  return sendEmail(to, emailTemplates.bookingConfirmation(data))
}



export async function sendAppointmentConfirmed(to: string, data: EmailTemplateData) {
  return sendEmail(to, emailTemplates.appointmentConfirmed(data))
}

export async function sendAppointmentCancelled(to: string, data: EmailTemplateData) {
  return sendEmail(to, emailTemplates.appointmentCancelled(data))
}

export async function sendInvoice(to: string, data: EmailTemplateData) {
  return sendEmail(to, emailTemplates.invoice(data))
} 