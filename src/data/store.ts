import { createContext, useContext } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type {
  AuditLog, DeanLetter, GateMovement, Incident, Notification,
  OverstayAlert, RegistrationRequest, Restriction, Role, User, Vehicle, Visitor
} from '../types'

export interface AppState {
  vehicles: Vehicle[]
  movements: GateMovement[]
  registrations: RegistrationRequest[]
  visitors: Visitor[]
  overstays: OverstayAlert[]
  incidents: Incident[]
  restrictions: Restriction[]
  letters: DeanLetter[]
  notifications: Notification[]
  audit: AuditLog[]
  users: User[]
  lockdown: boolean
}

export const initialState: AppState = {
  lockdown: false,
  vehicles: [
    { id:'v1', registrationNumber:'KCA 284L', model:'Toyota Corolla', type:'Sedan', colour:'Silver', ownerName:'Daniel Mwangi', universityId:'STU-2021-0842', department:'Computer Science', contactNumber:'+254 712 440 218', ownerCategory:'Student', registrationDate:'2025-02-14', expiryDate:'2027-02-14', status:'Active', campusStatus:'Inside', restrictions:[], violations:1 },
    { id:'v2', registrationNumber:'KDA 119A', model:'Honda CR-V', type:'SUV', colour:'White', ownerName:'Dr. Amina Patel', universityId:'FAC-2018-0211', department:'Engineering', contactNumber:'+254 722 181 092', ownerCategory:'Faculty', registrationDate:'2024-08-03', expiryDate:'2026-08-03', status:'Active', campusStatus:'Outside', restrictions:[], violations:0 },
    { id:'v3', registrationNumber:'KBZ 447M', model:'Nissan X-Trail', type:'SUV', colour:'Black', ownerName:'Peter Otieno', universityId:'STF-2019-1104', department:'Administration', contactNumber:'+254 733 660 801', ownerCategory:'Staff', registrationDate:'2024-11-20', expiryDate:'2026-11-20', status:'Active', campusStatus:'Inside', restrictions:['Temporary speed restriction'], violations:2 },
    { id:'v4', registrationNumber:'KDH 882P', model:'Toyota Hiace', type:'Van', colour:'Blue', ownerName:'Metro Services Ltd.', universityId:'CTR-2025-003', department:'External Contractor', contactNumber:'+254 700 991 347', ownerCategory:'Contractor', registrationDate:'2025-01-10', expiryDate:'2026-01-10', status:'Suspended', campusStatus:'Outside', restrictions:['Campus access suspended'], violations:3 },
  ],
  movements: [
    { id:'m1', vehicleId:'v1', registrationNumber:'KCA 284L', movementType:'Entry', timestamp:'2026-12-29T07:42:00', guardId:'Grace Njeri', gateId:'Main Gate', status:'Recorded' },
    { id:'m2', vehicleId:'v3', registrationNumber:'KBZ 447M', movementType:'Entry', timestamp:'2026-12-29T08:15:00', guardId:'James Kamau', gateId:'Main Gate', status:'Recorded' },
    { id:'m3', vehicleId:'v2', registrationNumber:'KDA 119A', movementType:'Exit', timestamp:'2026-12-29T09:05:00', guardId:'Grace Njeri', gateId:'Main Gate', status:'Recorded' },
  ],
  registrations: [
    { id:'r1', ownerName:'Mary Wanjiku', universityId:'STU-2024-1933', registrationNumber:'KET 335R', model:'Mazda CX-5', type:'SUV', colour:'Red', department:'Business', status:'Pending', submittedAt:'2026-12-29T08:20:00', history:['Submitted by owner'] },
    { id:'r2', ownerName:'Samuel Kiptoo', universityId:'STF-2022-0881', registrationNumber:'KCR 922T', model:'Honda Civic', type:'Sedan', colour:'Grey', department:'Facilities', status:'Under Review', submittedAt:'2026-12-28T14:10:00', history:['Submitted by owner','Moved to review'] },
  ],
  visitors: [
    { id:'vs1', name:'Leah Mensah', contactNumber:'+233 24 448 1120', vehicleNumber:'GH 4412-24', vehicleModel:'Toyota Prado', purpose:'Academic meeting', host:'Prof. Ruth Kimani', department:'Research', expectedArrival:'2026-12-29T11:00:00', expectedDeparture:'2026-12-29T16:00:00', status:'Approved', passCode:'VST-KM-7A2D' },
  ],
  overstays: [
    { id:'o1', vehicleNumber:'KCA 284L', ownerName:'Daniel Mwangi', enteredAt:'2026-12-29T07:42:00', thresholdHours:8, status:'Open' },
  ],
  incidents: [
    { id:'i1', vehicleNumber:'KBZ 447M', type:'Overspeeding', location:'West access road', timestamp:'2026-12-28T16:22:00', description:'Vehicle exceeded the 40 km/h campus limit near the library junction.', guardId:'James Kamau', status:'Under Investigation', history:['Reported at 16:22','Assigned to security officer'] },
  ],
  restrictions: [
    { id:'rs1', vehicleNumber:'KBZ 447M', reason:'Temporary restriction pending review of speeding incident', incidentId:'i1', duration:'Temporary', status:'Approved', expiresAt:'2026-12-31', approvingOfficer:'Security Officer Jane', createdAt:'2026-12-28T17:10:00' },
  ],
  letters: [],
  notifications: [
    { id:'n1', title:'New vehicle registration', message:'Mary Wanjiku submitted a vehicle registration request.', type:'registration', read:false, timestamp:'2026-12-29T08:20:00' },
    { id:'n2', title:'Visitor pass approved', message:'Leah Mensah has an approved visitor pass.', type:'visitor', read:false, timestamp:'2026-12-29T09:10:00' },
  ],
  audit: [
    { id:'a1', actor:'James Kamau', action:'Recorded Entry', resource:'KCA 284L', timestamp:'2026-12-29T07:42:00', description:'Vehicle entry recorded at Main Gate', previous:'Outside', updated:'Inside' },
  ],
  users: [
    { id:'u1', name:'Grace Njeri', role:'guard', email:'grace.njeri@university.edu', department:'Security' },
    { id:'u2', name:'Jane Muthoni', role:'officer', email:'jane.muthoni@university.edu', department:'Security' },
    { id:'u3', name:'Campus Administrator', role:'admin', email:'admin@university.edu', department:'ICT' },
    { id:'u4', name:'Daniel Mwangi', role:'owner', email:'daniel.mwangi@university.edu', department:'Computer Science', universityId:'STU-2021-0842' },
    { id:'u5', name:'Dean Campus Affairs', role:'dean', email:'dean.affairs@university.edu', department:'Campus Affairs' },
  ],
}

export interface AppContextValue {
  state: AppState
  setState: Dispatch<SetStateAction<AppState>>
  currentUser: User | null
  login: (role: Role) => void
  logout: () => void
  addAudit: (entry: Omit<AuditLog, 'id' | 'timestamp'>) => void
  notify: (title: string, message: string, type: Notification['type']) => void
}

export const AppContext = createContext<AppContextValue | null>(null)

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp must be used inside AppProvider')
  return value
}
