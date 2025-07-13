import React, { memo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CheckCircle, XCircle, AlertCircle, Clock, DollarSign, Printer } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

interface Booking {
  id: string
  full_name: string
  email: string
  phone: string
  services: string[]
  preferred_date: string
  preferred_time: string
  status: 'pending' | 'missed' | 'completed'
  created_at: string
  notes?: string
  discount_amount?: number
  subtotal: number
  total: number
  isPastDue: boolean
  customers?: {
    id: string
    full_name: string
    email: string
    phone: string
    total_visits: number
    total_spent: number
  }
}

interface BookingRowProps {
  booking: Booking
  discountValue: number
  isCompleting: boolean
  onCompleteBooking: (id: string) => void
  onDiscountChange: (id: string, discount: number) => void
  onPrintInvoice: (booking: Booking) => void
}

const BookingRow = memo(function BookingRow({
  booking,
  discountValue,
  isCompleting,
  onCompleteBooking,
  onDiscountChange,
  onPrintInvoice
}: BookingRowProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />
      case 'completed':
        return <CheckCircle className="h-4 w-4" />
      case 'missed':
        return <AlertCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'missed':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <tr key={booking.id} className="border-b hover:bg-gray-50">
      <td className="p-4">
        <div className="font-medium">{booking.full_name}</div>
        <div className="text-sm text-gray-500">{booking.email}</div>
        <div className="text-sm text-gray-500">{booking.phone}</div>
      </td>
      <td className="p-4">
        <div className="text-sm">
          {booking.services.map((service, index) => (
            <span key={index} className="inline-block bg-gray-100 rounded-full px-2 py-1 text-xs mr-1 mb-1">
              {service}
            </span>
          ))}
        </div>
      </td>
      <td className="p-4">
        <div className="text-sm font-medium">{booking.preferred_date}</div>
        <div className="text-sm text-gray-500">{booking.preferred_time}</div>
      </td>
      <td className="p-4">
        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
          {getStatusIcon(booking.status)}
          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
        </span>
      </td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-gray-400" />
          <Input
            type="number"
            min="0"
            max={booking.subtotal}
            step="0.01"
            value={discountValue}
            onChange={(e) => onDiscountChange(booking.id, parseFloat(e.target.value) || 0)}
            className="w-20 text-sm"
            disabled={booking.status === 'completed'}
            title={`Maximum discount: ${formatCurrency(booking.subtotal)}`}
          />
        </div>
      </td>
      <td className="p-4">
        <div className="text-sm font-medium">
          {formatCurrency(Math.max(0, booking.subtotal - discountValue))}
        </div>
      </td>
      <td className="p-4">
        <div className="flex gap-2">
          {booking.status === 'pending' && (
            <Button
              size="sm"
              onClick={() => onCompleteBooking(booking.id)}
              disabled={isCompleting}
              className="bg-green-600 hover:bg-green-700"
            >
              {isCompleting ? 'Completing...' : 'Complete'}
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={() => onPrintInvoice(booking)}
          >
            <Printer className="h-4 w-4" />
          </Button>
        </div>
      </td>
    </tr>
  )
})

export default BookingRow 