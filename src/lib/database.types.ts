export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      shops: {
        Row: {
          id: string
          name: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          created_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          username: string
          email: string               // added email
          role: 'super_admin' | 'shop_owner'
          shop_id: string | null
          subscription_start: string | null
          subscription_end: string | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          id: string
          username: string
          email: string               // added email
          role: 'super_admin' | 'shop_owner'
          shop_id?: string | null
          subscription_start?: string | null
          subscription_end?: string | null
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          username?: string
          email?: string              // added email
          role?: 'super_admin' | 'shop_owner'
          shop_id?: string | null
          subscription_start?: string | null
          subscription_end?: string | null
          is_active?: boolean
          created_at?: string
        }
      }
      customers: {
        Row: {
          id: string
          shop_id: string
          full_name: string
          father_name: string
          phone_number: string
          gender: 'male' | 'female'
          created_at: string
        }
        Insert: {
          id?: string
          shop_id: string
          full_name: string
          father_name: string
          phone_number: string
          gender: 'male' | 'female'
          created_at?: string
        }
        Update: {
          id?: string
          shop_id?: string
          full_name?: string
          father_name?: string
          phone_number?: string
          gender?: 'male' | 'female'
          created_at?: string
        }
      }
      products: {
        Row: {
          id: string
          shop_id: string
          category: string
          type: string
          unit: 'carton' | 'kilogram'
          unit_price: number
          created_at: string
        }
        Insert: {
          id?: string
          shop_id: string
          category: string
          type: string
          unit: 'carton' | 'kilogram'
          unit_price: number
          created_at?: string
        }
        Update: {
          id?: string
          shop_id?: string
          category?: string
          type?: string
          unit?: 'carton' | 'kilogram'
          unit_price?: number
          created_at?: string
        }
      }
      sales: {
        Row: {
          id: string
          shop_id: string
          customer_id: string
          total_amount: number
          paid_amount: number
          remaining_amount: number
          status: 'paid' | 'partial'
          sale_date: string
          created_at: string
        }
        Insert: {
          id?: string
          shop_id: string
          customer_id: string
          total_amount?: number
          paid_amount?: number
          remaining_amount?: number
          status: 'paid' | 'partial'
          sale_date?: string
          created_at?: string
        }
        Update: {
          id?: string
          shop_id?: string
          customer_id?: string
          total_amount?: number
          paid_amount?: number
          remaining_amount?: number
          status?: 'paid' | 'partial'
          sale_date?: string
          created_at?: string
        }
      }
      sale_items: {
        Row: {
          id: string
          sale_id: string
          product_id: string
          quantity: number
          unit_price: number
          total_price: number
        }
        Insert: {
          id?: string
          sale_id: string
          product_id: string
          quantity: number
          unit_price: number
          total_price: number
        }
        Update: {
          id?: string
          sale_id?: string
          product_id?: string
          quantity?: number
          unit_price?: number
          total_price?: number
        }
      }
      payments: {
        Row: {
          id: string
          sale_id: string
          shop_id: string
          amount: number
          payment_date: string
          created_at: string
        }
        Insert: {
          id?: string
          sale_id: string
          shop_id: string
          amount: number
          payment_date?: string
          created_at?: string
        }
        Update: {
          id?: string
          sale_id?: string
          shop_id?: string
          amount?: number
          payment_date?: string
          created_at?: string
        }
      }
    }
  }
}
