/**
 * GHN Database Abstraction Layer
 * Wrapper around GHN API for shipping calculations
 */

import { calculateGHNShippingFee } from './ghn'

// Mock types for districts and wards
export interface District {
  id: number
  district_id?: number
  name?: string
  district_name?: string
}

export interface Ward {
  code?: string
  ward_code?: string
  name?: string
  ward_name?: string
}

/**
 * Calculate shipping fee from GHN API
 */
export async function calculateShippingFee(params: {
  service_id: number
  from_district_id: number
  from_ward_code: string
  to_district_id: number
  to_ward_code: string
  weight: number
  length: number
  width: number
  height: number
  insurance_value: number
  coupon: string | null
}): Promise<{
  success: boolean
  data?: {
    total: number
    service_fee: number
    insurance_fee: number
    pick_station_fee: number
    pick_remote_areas_fee: number
    deliver_remote_areas_fee: number
    cod_fee: number
  }
  error?: string
}> {
  try {
    const result = await calculateGHNShippingFee({
      service_type_id: params.service_id,
      from_district_id: params.from_district_id,
      from_ward_code: params.from_ward_code,
      to_district_id: params.to_district_id,
      to_ward_code: params.to_ward_code,
      weight: params.weight,
      length: params.length,
      width: params.width,
      height: params.height,
      insurance_value: params.insurance_value,
      coupon: params.coupon,
    })

    return result as any
  } catch (error) {
    console.error('Calculate shipping fee error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * Get available GHN services between two districts
 */
export async function getAvailableServices(params: {
  from_district_id: number
  to_district_id: number
}): Promise<{
  success: boolean
  services?: Array<{
    service_id: number
    service_name: string
  }>
  error?: string
}> {
  try {
    // For now, return standard services
    // In production, you would call GHN API to get actual available services
    return {
      success: true,
      services: [
        { service_id: 2, service_name: 'Hàng nhẹ (Standard)' },
        { service_id: 5, service_name: 'Hàng nặng (Heavy)' },
      ],
    }
  } catch (error) {
    console.error('Get available services error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * Get districts (placeholder - would fetch from API in production)
 */
export async function getDistricts(provinceId?: number): Promise<{
  success: boolean
  districts?: District[]
  error?: string
}> {
  // Return empty array - would implement actual API call
  return {
    success: true,
    districts: [],
  }
}

/**
 * Get wards for a district (placeholder - would fetch from API in production)
 */
export async function getWards(districtId: number): Promise<{
  success: boolean
  wards?: Ward[]
  error?: string
}> {
  // Return empty array - would implement actual API call
  return {
    success: true,
    wards: [],
  }
}
