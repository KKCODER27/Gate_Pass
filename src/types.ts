export type Role = 'guard' | 'officer' | 'admin' | 'owner' | 'dean'

export interface User {
  id: string
  name: string
  role: Role
  email: string
  department?: string
  universityId?: string
}

export type CampusStatus = 'Inside' | 'Outside'
export type VehicleStatus = 'Active' | 'Suspended' | 'Expired'

export interface Vehicle {
  id: string
  registrationNumber: string
  model: string
  type: 'Sedan' | 'SUV' | 'Motorcycle' | 'Van' | 'Truck'
  colour: string
  ownerName: string
  universityId: string
  department: string
  contactNumber: string
  ownerCategory: 'Student' | 'Faculty' | 'Staff' | 'Contractor' | 'Visitor'
  registrationDate: string
  expiryDate: string
  status: VehicleStatus
  campusStatus: CampusStatus
  restrictions: string[]
  violations: number
}

export interface GateMovement {
  id: string
  vehicleId: string
  registrationNumber: string
  movementType: 'Entry' | 'Exit'
  timestamp: string
  guardId: string
  gateId: string
  status: 'Recorded' | 'Authorized override'
  note?: string
}

export interface RegistrationRequest {
  id: string
  ownerName: string
  universityId: string
  registrationNumber: string
  model: string
  type: Vehicle['type']
  colour: string
  department: string
  status: 'Pending' | 'Under Review' | 'Approved' | 'Rejected' | 'More Information Required'
  submittedAt: string
  history: string[]
}

export interface Visitor {
  id: string
  name: string
  contactNumber: string
  vehicleNumber: string
  vehicleModel: string
  purpose: string
  host: string
  department: string
  expectedArrival: string
  expectedDeparture: string
  status: 'Invited' | 'Approved' | 'Checked In' | 'Checked Out' | 'Expired'
  passCode: string
}

export interface OverstayAlert {
  id: string
  vehicleNumber: string
  ownerName: string
  enteredAt: string
  thresholdHours: number
  status: 'Open' | 'Investigating' | 'Resolved' | 'Escalated'
  explanation?: string
}

export interface Incident {
  id: string
  vehicleNumber: string
  type: 'Overspeeding' | 'Rash driving' | 'Wrong-side driving' | 'Unauthorized parking' | 'Restricted-area driving' | 'Disobeying security instructions' | 'Other'
  location: string
  timestamp: string
  description: string
  guardId: string
  status: 'Reported' | 'Under Investigation' | 'Driver Questioned' | 'Awaiting Approval' | 'Resolved' | 'Escalated'
  history: string[]
}

export interface Restriction {
  id: string
  vehicleNumber: string
  reason: string
  incidentId?: string
  duration: 'Temporary' | 'Indefinite pending review' | 'Permanent'
  status: 'Pending' | 'Approved' | 'Reinstated'
  expiresAt?: string
  approvingOfficer?: string
  createdAt: string
}

export interface DeanLetter {
  id: string
  reference: string
  vehicleNumber: string
  ownerName: string
  universityId: string
  incidentId: string
  remarks: string
  status: 'Draft' | 'Sent' | 'Remarked' | 'Resolved'
  createdAt: string
}

export interface Notification {
  id: string
  title: string
  message: string
  type: 'registration' | 'visitor' | 'overstay' | 'violation' | 'restriction' | 'warning' | 'dean'
  read: boolean
  timestamp: string
}

export interface AuditLog {
  id: string
  actor: string
  action: string
  resource: string
  timestamp: string
  description: string
  previous?: string
  updated?: string
}
