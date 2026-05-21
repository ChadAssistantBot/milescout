"use client"

import { useState, useRef, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Camera, DollarSign, Trash2, AlertCircle, Receipt as ReceiptIcon } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { addReceipt, getUserReceipts, deleteReceipt, uploadReceiptImage } from "@/lib/receipts"
import type { Receipt } from "@/lib/types"

type ReceiptFormData = {
  merchant: string
  total: string
  date: string
  category: string
  note: string
}

const CATEGORIES = [
  { value: 'food', label: 'Food & Dining' },
  { value: 'fuel', label: 'Fuel' },
  { value: 'supplies', label: 'Supplies' },
  { value: 'travel', label: 'Travel' },
  { value: 'hotel', label: 'Hotel' },
  { value: 'other', label: 'Other' },
]

export default function ReceiptsPage() {
  const { user } = useAuth()
  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [showForm, setShowForm] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [loading, setLoading] = useState(true)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [formData, setFormData] = useState<ReceiptFormData>({
    merchant: '',
    total: '',
    date: new Date().toISOString().split('T')[0],
    category: 'other',
    note: '',
  })

  useEffect(() => {
    if (!user) {
      setReceipts([])
      setLoading(false)
      return
    }
    loadReceipts()
  }, [user])

  const loadReceipts = async () => {
    if (!user) return
    try {
      const data = await getUserReceipts(user.uid)
      setReceipts(data)
    } catch (err) {
      console.error('Error loading receipts:', err)
    } finally {
      setLoading(false)
    }
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return

    setScanning(true)
    
    try {
      const photoUrl = await uploadReceiptImage(user.uid, file)
      setFormData(prev => ({ ...prev, photoUrl: photoUrl } as any))
      setScanning(false)
    } catch (err) {
      console.error('Error uploading image:', err)
      setScanning(false)
    }
  }

  const handleAddReceipt = async () => {
    if (!user || !formData.merchant || !formData.total) return

    try {
      await addReceipt(
        user.uid,
        formData.merchant,
        parseFloat(formData.total),
        formData.category,
        null,
        null,
        formData.date,
        formData.note
      )
      setFormData({ merchant: '', total: '', date: new Date().toISOString().split('T')[0], category: 'other', note: '' })
      setShowForm(false)
      await loadReceipts()
    } catch (err) {
      console.error('Error adding receipt:', err)
    }
  }

  const handleDelete = async (receiptId: string, photoUrl: string | null) => {
    try {
      await deleteReceipt(receiptId, photoUrl)
      await loadReceipts()
    } catch (err) {
      console.error('Error deleting receipt:', err)
    }
  }

  const totalExpenses = receipts.reduce((sum, r) => sum + (r.totalAmount || 0), 0)

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Receipts</h1>
          <p className="text-muted-foreground">Scan and track business expenses</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-primary">${totalExpenses.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground">{receipts.length} expenses</p>
        </div>
      </div>

      {/* Add Receipt Form */}
      {showForm && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Add Receipt</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Photo Upload */}
            <div className="space-y-2">
              <Label>Receipt Photo</Label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handlePhotoUpload}
              />
              <Button
                variant="outline"
                className="w-full h-20 border-dashed"
                onClick={() => fileInputRef.current?.click()}
                disabled={scanning}
              >
                <Camera className="w-6 h-6 mr-2" />
                {scanning ? 'Scanning receipt...' : 'Take Photo or Upload'}
              </Button>
              {scanning && (
                <Alert>
                  <AlertCircle className="w-4 h-4" />
                  <AlertTitle>Processing</AlertTitle>
                  <AlertDescription>Extracting merchant and amount...</AlertDescription>
                </Alert>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="merchant">Merchant *</Label>
                <Input
                  id="merchant"
                  placeholder="Store name"
                  value={formData.merchant}
                  onChange={e => setFormData(prev => ({ ...prev, merchant: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="total">Amount *</Label>
                <Input
                  id="total"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.total}
                  onChange={e => setFormData(prev => ({ ...prev, total: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={e => setFormData(prev => ({ ...prev, date: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={val => setFormData(prev => ({ ...prev, category: val }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(cat => (
                      <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="note">Note (optional)</Label>
              <Input
                id="note"
                placeholder="Additional details"
                value={formData.note}
                onChange={e => setFormData(prev => ({ ...prev, note: e.target.value }))}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
              <Button className="flex-1" onClick={handleAddReceipt}>
                Add Receipt
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Button */}
      {!showForm && (
        <Button onClick={() => setShowForm(true)} className="w-full">
          <ReceiptIcon className="w-5 h-5 mr-2" />
          Add Receipt
        </Button>
      )}

      {/* Receipts List */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">All Receipts</h2>
        {receipts.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <ReceiptIcon className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">No receipts yet</p>
              <p className="text-xs text-muted-foreground mt-1">Add your first receipt to start tracking expenses</p>
            </CardContent>
          </Card>
        ) : (
          receipts.map(receipt => (
            <Card key={receipt.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <ReceiptIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium truncate">{receipt.merchantName}</p>
                        <p className="font-bold text-lg">${receipt.totalAmount.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="default" className="text-xs">{CATEGORIES.find(c => c.value === receipt.category)?.label || receipt.category}</Badge>
                        <span className="text-xs text-muted-foreground">{receipt.date}</span>
                      </div>
                      {receipt.note && (
                        <p className="text-xs text-muted-foreground mt-1">{receipt.note}</p>
                      )}
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(receipt.id, receipt.photoUrl)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
