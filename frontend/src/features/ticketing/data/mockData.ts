import { addDays, addHours, formatDateShort, formatTime, NOW } from './format'
import type {
  Activity,
  Administrator,
  AppNotification,
  AuditLogEntry,
  BorrowingStatus,
  CctvStatus,
  Equipment,
  EquipmentCategory,
  EquipmentLoan,
  EquipmentStatus,
  Office,
  Priority,
  RepairStatus,
  RequestCategory,
  RequestHistoryEntry,
  RequestStatus,
  ServiceRequest,
  ServiceType,
  SystemSettings,
  Technician,
} from './types'

/* -------------------------------------------------------------------------- */
/*  People & offices                                                          */
/* -------------------------------------------------------------------------- */

export const administrator: Administrator = {
  name: 'Reynaldo C. Cruz',
  role: 'ITSD System Administrator',
  email: 'rcruz@valencia.gov.ph',
  phone: '0917 845 2210',
  initials: 'RC',
}

export const offices: Office[] = [
  {
    code: 'CMO',
    name: 'Office of the City Mayor',
    shortName: "City Mayor's Office",
    address: 'City Hall, Main Building, Valencia, Bukidnon',
    contact: '(088) 555-0101',
    email: 'citymayor@valencia.gov.ph',
    representative: 'Alma R. Dela Cruz',
    active: true,
  },
  {
    code: 'CTO',
    name: "City Treasurer's Office",
    shortName: "City Treasurer's Office",
    address: 'City Hall, Ground Floor, Valencia, Bukidnon',
    contact: '(088) 555-0102',
    email: 'treasurer@valencia.gov.ph',
    representative: 'Ramon P. Bautista',
    active: true,
  },
  {
    code: 'CHO',
    name: 'City Health Office',
    shortName: 'City Health Office',
    address: 'City Health Compound, Valencia, Bukidnon',
    contact: '(088) 555-0103',
    email: 'health@valencia.gov.ph',
    representative: 'Liza M. Fernandez',
    active: true,
  },
  {
    code: 'CAGO',
    name: 'City Agriculture Office',
    shortName: 'City Agriculture Office',
    address: 'City Hall Annex, Valencia, Bukidnon',
    contact: '(088) 555-0104',
    email: 'agriculture@valencia.gov.ph',
    representative: 'Noel S. Ramos',
    active: true,
  },
  {
    code: 'CEO',
    name: 'City Engineering Office',
    shortName: 'City Engineering Office',
    address: 'City Hall Annex B, Valencia, Bukidnon',
    contact: '(088) 555-0105',
    email: 'engineering@valencia.gov.ph',
    representative: 'Dante M. Rivera',
    active: true,
  },
  {
    code: 'CSWDO',
    name: 'City Social Welfare and Development Office',
    shortName: 'CSWD Office',
    address: 'City Hall Annex, Valencia, Bukidnon',
    contact: '(088) 555-0106',
    email: 'cswdo@valencia.gov.ph',
    representative: 'Grace T. Villamor',
    active: true,
  },
  {
    code: 'CBO',
    name: 'City Budget Office',
    shortName: 'City Budget Office',
    address: 'City Hall, Second Floor, Valencia, Bukidnon',
    contact: '(088) 555-0107',
    email: 'budget@valencia.gov.ph',
    representative: 'Elenita S. Marquez',
    active: true,
  },
  {
    code: 'SP',
    name: 'Sangguniang Panlungsod',
    shortName: 'Sangguniang Panlungsod',
    address: 'Legislative Building, City Hall Compound, Valencia, Bukidnon',
    contact: '(088) 555-0108',
    email: 'sp@valencia.gov.ph',
    representative: 'Victor A. Salazar',
    active: true,
  },
  {
    code: 'CCRO',
    name: "City Civil Registrar's Office",
    shortName: 'Civil Registrar Office',
    address: 'City Hall, Ground Floor, Valencia, Bukidnon',
    contact: '(088) 555-0109',
    email: 'civilregistrar@valencia.gov.ph',
    representative: 'Editha M. Lumanas',
    active: true,
  },
  {
    code: 'CASSO',
    name: "City Assessor's Office",
    shortName: "City Assessor's Office",
    address: 'City Hall, Second Floor, Valencia, Bukidnon',
    contact: '(088) 555-0110',
    email: 'assessor@valencia.gov.ph',
    representative: 'Florentino G. Abalos',
    active: true,
  },
  {
    code: 'CAO',
    name: 'City Accounting Office',
    shortName: 'City Accounting Office',
    address: 'City Hall, Second Floor, Valencia, Bukidnon',
    contact: '(088) 555-0111',
    email: 'accounting@valencia.gov.ph',
    representative: 'Wilma C. Sarmiento',
    active: true,
  },
  {
    code: 'BPLO',
    name: 'Business Permits and Licensing Office',
    shortName: 'BPLO',
    address: 'City Hall, Ground Floor, Valencia, Bukidnon',
    contact: '(088) 555-0112',
    email: 'bplo@valencia.gov.ph',
    representative: 'Joey R. Magbanua',
    active: true,
  },
  {
    code: 'CDRRMO',
    name: 'City Disaster Risk Reduction and Management Office',
    shortName: 'CDRRM Office',
    address: 'CDRRM Operations Center, Valencia, Bukidnon',
    contact: '(088) 555-0113',
    email: 'cdrrmo@valencia.gov.ph',
    representative: 'Alex D. Tabios',
    active: true,
  },
  {
    code: 'CENRO',
    name: 'City Environment and Natural Resources Office',
    shortName: 'CENR Office',
    address: 'City Hall Annex, Valencia, Bukidnon',
    contact: '(088) 555-0114',
    email: 'cenro@valencia.gov.ph',
    representative: 'Marilou B. Cadiz',
    active: true,
  },
]

export const technicians: Technician[] = [
  {
    id: 't1',
    name: 'Engr. Marco Villanueva',
    position: 'Computer Repair Specialist',
    specialization: ['Hardware diagnostics', 'System repair', 'Preventive maintenance'],
    contact: '0917 302 1188',
    email: 'm.villanueva@valencia.gov.ph',
    availability: 'Available',
    active: true,
    capacity: 6,
  },
  {
    id: 't2',
    name: 'Jessa Mae Amora',
    position: 'IT Support Technician',
    specialization: ['Peripherals', 'Software support', 'Printer servicing'],
    contact: '0918 441 0962',
    email: 'j.amora@valencia.gov.ph',
    availability: 'On Assignment',
    active: true,
    capacity: 6,
  },
  {
    id: 't3',
    name: 'Kier D. Salazar',
    position: 'Network and CCTV Technician',
    specialization: ['Networking', 'CCTV systems', 'Structured cabling'],
    contact: '0917 887 2245',
    email: 'k.salazar@valencia.gov.ph',
    availability: 'Available',
    active: true,
    capacity: 6,
  },
  {
    id: 't4',
    name: 'Angelica Bautista',
    position: 'IT Support Technician',
    specialization: ['Hardware diagnostics', 'Preventive maintenance'],
    contact: '0919 203 7741',
    email: 'a.bautista@valencia.gov.ph',
    availability: 'On Assignment',
    active: true,
    capacity: 6,
  },
  {
    id: 't5',
    name: 'Ronnie Galendez',
    position: 'CCTV Systems Operator',
    specialization: ['Surveillance systems', 'Footage review', 'CCTV maintenance'],
    contact: '0920 556 8813',
    email: 'r.galendez@valencia.gov.ph',
    availability: 'Available',
    active: true,
    capacity: 6,
  },
  {
    id: 't6',
    name: 'Niño Estrella',
    position: 'Computer Maintenance Technician',
    specialization: ['Preventive maintenance', 'Hardware installation'],
    contact: '0917 664 2088',
    email: 'n.estrella@valencia.gov.ph',
    availability: 'On Leave',
    active: true,
    capacity: 5,
  },
]

const technicianById = new Map(technicians.map((tech) => [tech.id, tech]))
const officeByCode = new Map(offices.map((office) => [office.code, office]))

/* -------------------------------------------------------------------------- */
/*  Equipment inventory and active loans                                      */
/* -------------------------------------------------------------------------- */

interface EquipmentSeed {
  name: string
  category: EquipmentCategory
  tagNumber: string
  serialNumber: string
  brand: string
  model: string
  parNumber: string
  parAssignedTo: string
  amount: number
  location: string
  status: EquipmentStatus
  condition: string
  remarks?: string
}

const equipmentSeeds: EquipmentSeed[] = [
  {
    name: 'Acer Veriton X2660G',
    category: 'System Unit',
    tagNumber: 'ITSD-SYS-018',
    serialNumber: 'DTVX2660G-01842',
    brand: 'Acer',
    model: 'Veriton X2660G',
    parNumber: 'PAR-2024-0118',
    parAssignedTo: "City Treasurer's Office",
    amount: 38500,
    location: "City Treasurer's Office",
    status: 'Available',
    condition: 'Good',
  },
  {
    name: 'HP ProDesk 400 G7',
    category: 'System Unit',
    tagNumber: 'ITSD-SYS-026',
    serialNumber: 'PHP400G7-09276',
    brand: 'HP',
    model: 'ProDesk 400 G7',
    parNumber: 'PAR-2025-0026',
    parAssignedTo: 'City Engineering Office',
    amount: 41200,
    location: 'City Engineering Office',
    status: 'Available',
    condition: 'Good',
  },
  {
    name: 'Lenovo ThinkCentre M70q',
    category: 'System Unit',
    tagNumber: 'ITSD-SYS-021',
    serialNumber: 'LNM70Q-33512',
    brand: 'Lenovo',
    model: 'ThinkCentre M70q',
    parNumber: 'PAR-2024-0121',
    parAssignedTo: 'City Social Welfare and Development Office',
    amount: 42900,
    location: 'ITSD Equipment Room',
    status: 'Under Repair',
    condition: 'For diagnostics',
    remarks: 'Intermittent shutdown during processing.',
  },
  {
    name: 'Dell P2422H Monitor',
    category: 'Monitor',
    tagNumber: 'ITSD-MON-015',
    serialNumber: 'CN0P2422H-4410',
    brand: 'Dell',
    model: 'P2422H',
    parNumber: 'PAR-2023-0215',
    parAssignedTo: 'City Accounting Office',
    amount: 12400,
    location: 'City Accounting Office',
    status: 'Available',
    condition: 'Good',
  },
  {
    name: 'Samsung S24R350 Monitor',
    category: 'Monitor',
    tagNumber: 'ITSD-MON-041',
    serialNumber: 'SMS24R350-7712',
    brand: 'Samsung',
    model: 'S24R350',
    parNumber: 'PAR-2025-0041',
    parAssignedTo: 'City Health Office',
    amount: 9800,
    location: 'City Health Office',
    status: 'Available',
    condition: 'Good',
  },
  {
    name: 'Dell Latitude 5440',
    category: 'Laptop',
    tagNumber: 'ITSD-LPT-022',
    serialNumber: 'DLL5440-88213',
    brand: 'Dell',
    model: 'Latitude 5440',
    parNumber: 'PAR-2025-0122',
    parAssignedTo: 'City Agriculture Office',
    amount: 56800,
    location: 'City Agriculture Office',
    status: 'Borrowed',
    condition: 'Good',
    remarks: 'Released to City Agriculture Office for field validation.',
  },
  {
    name: 'Lenovo ThinkPad E14',
    category: 'Laptop',
    tagNumber: 'ITSD-LPT-027',
    serialNumber: 'LNE14-66502',
    brand: 'Lenovo',
    model: 'ThinkPad E14 Gen 4',
    parNumber: 'PAR-2025-0127',
    parAssignedTo: 'ITSD',
    amount: 54900,
    location: 'ITSD Equipment Room',
    status: 'Available',
    condition: 'Good',
  },
  {
    name: 'Acer TravelMate P214',
    category: 'Laptop',
    tagNumber: 'ITSD-LPT-029',
    serialNumber: 'ACTM214-10327',
    brand: 'Acer',
    model: 'TravelMate P214',
    parNumber: 'PAR-2024-0129',
    parAssignedTo: 'Business Permits and Licensing Office',
    amount: 47200,
    location: 'Business Permits and Licensing Office',
    status: 'Borrowed',
    condition: 'Good',
    remarks: 'On loan for satellite permits processing.',
  },
  {
    name: 'HP ProOne 440 G6',
    category: 'All-in-One Computer',
    tagNumber: 'ITSD-AIO-011',
    serialNumber: 'HPP440G6-22190',
    brand: 'HP',
    model: 'ProOne 440 G6',
    parNumber: 'PAR-2024-0311',
    parAssignedTo: "City Civil Registrar's Office",
    amount: 61500,
    location: "City Civil Registrar's Office",
    status: 'Borrowed',
    condition: 'Good',
    remarks: 'Used for satellite registration activities.',
  },
  {
    name: 'Lenovo ThinkCentre A70z',
    category: 'All-in-One Computer',
    tagNumber: 'ITSD-AIO-009',
    serialNumber: 'LNA70Z-44108',
    brand: 'Lenovo',
    model: 'ThinkCentre A70z',
    parNumber: 'PAR-2022-0309',
    parAssignedTo: 'Office of the City Mayor',
    amount: 48900,
    location: 'Office of the City Mayor',
    status: 'Borrowed',
    condition: 'Fair',
    remarks: 'Temporary unit for records digitization.',
  },
  {
    name: 'HP LaserJet Pro M404dn',
    category: 'Printer',
    tagNumber: 'ITSD-PRN-024',
    serialNumber: 'HPM404DN-55210',
    brand: 'HP',
    model: 'LaserJet Pro M404dn',
    parNumber: 'PAR-2024-0424',
    parAssignedTo: "City Treasurer's Office",
    amount: 23900,
    location: "City Treasurer's Office",
    status: 'Available',
    condition: 'Good',
  },
  {
    name: 'Canon imageCLASS MF3010',
    category: 'Printer',
    tagNumber: 'ITSD-PRN-031',
    serialNumber: 'CNMF3010-77214',
    brand: 'Canon',
    model: 'imageCLASS MF3010',
    parNumber: 'PAR-2023-0431',
    parAssignedTo: 'City Social Welfare and Development Office',
    amount: 15600,
    location: 'CSWD Office',
    status: 'Borrowed',
    condition: 'Good',
    remarks: 'Released for onsite social pension processing.',
  },
  {
    name: 'Epson L3210',
    category: 'Printer',
    tagNumber: 'ITSD-PRN-036',
    serialNumber: 'EPL3210-98231',
    brand: 'Epson',
    model: 'L3210',
    parNumber: 'PAR-2025-0436',
    parAssignedTo: 'City Health Office',
    amount: 11200,
    location: 'City Health Office',
    status: 'Under Repair',
    condition: 'For servicing',
    remarks: 'Print head and roller assembly under inspection.',
  },
  {
    name: 'Epson EB-X51',
    category: 'Projector',
    tagNumber: 'ITSD-PRJ-014',
    serialNumber: 'EPEBX51-31077',
    brand: 'Epson',
    model: 'EB-X51',
    parNumber: 'PAR-2024-0514',
    parAssignedTo: 'City Budget Office',
    amount: 32800,
    location: 'City Budget Office',
    status: 'Borrowed',
    condition: 'Good',
    remarks: 'Released for the 2027 budget deliberation series.',
  },
  {
    name: 'Epson EB-FH06',
    category: 'Projector',
    tagNumber: 'ITSD-PRJ-017',
    serialNumber: 'EPFH06-44205',
    brand: 'Epson',
    model: 'EB-FH06',
    parNumber: 'PAR-2025-0517',
    parAssignedTo: 'ITSD',
    amount: 44500,
    location: 'ITSD Equipment Room',
    status: 'Available',
    condition: 'Excellent',
  },
  {
    name: 'BenQ MX560',
    category: 'Projector',
    tagNumber: 'ITSD-PRJ-019',
    serialNumber: 'BQMX560-11932',
    brand: 'BenQ',
    model: 'MX560',
    parNumber: 'PAR-2023-0519',
    parAssignedTo: 'Sangguniang Panlungsod',
    amount: 27900,
    location: 'Sangguniang Panlungsod',
    status: 'Available',
    condition: 'Good',
  },
  {
    name: 'Logitech MK270 Combo',
    category: 'Accessories',
    tagNumber: 'ITSD-ACC-012',
    serialNumber: 'LGMK270-22108',
    brand: 'Logitech',
    model: 'MK270',
    parNumber: 'PAR-2024-0612',
    parAssignedTo: 'ITSD',
    amount: 1850,
    location: 'ITSD Equipment Room',
    status: 'Available',
    condition: 'Good',
  },
  {
    name: 'APC Smart-UPS 1500VA',
    category: 'Other',
    tagNumber: 'ITSD-UPS-006',
    serialNumber: 'APC1500-33209',
    brand: 'APC',
    model: 'SMT1500I',
    parNumber: 'PAR-2023-0706',
    parAssignedTo: 'ITSD',
    amount: 28900,
    location: 'ITSD Server Room',
    status: 'Available',
    condition: 'Good',
  },
  {
    name: 'Lenovo ThinkCentre M70q (Spare)',
    category: 'System Unit',
    tagNumber: 'ITSD-SYS-033',
    serialNumber: 'LNM70Q-99124',
    brand: 'Lenovo',
    model: 'ThinkCentre M70q',
    parNumber: 'PAR-2022-0133',
    parAssignedTo: 'ITSD',
    amount: 40900,
    location: 'ITSD Equipment Room',
    status: 'Retired',
    condition: 'Retired',
    remarks: 'End of useful life; scheduled for disposal.',
  },
  {
    name: 'Acer K202HQL Monitor',
    category: 'Monitor',
    tagNumber: 'ITSD-MON-038',
    serialNumber: 'ACK202HQL-55019',
    brand: 'Acer',
    model: 'K202HQL',
    parNumber: 'PAR-2022-0238',
    parAssignedTo: 'ITSD',
    amount: 6200,
    location: 'ITSD Equipment Room',
    status: 'Unavailable',
    condition: 'For disposal',
    remarks: 'Screen damage beyond repair.',
  },
]

export const equipment: Equipment[] = equipmentSeeds.map((seed, index) => ({
  id: `eq-${String(index + 1).padStart(2, '0')}`,
  ...seed,
}))

const equipmentByTag = new Map(equipment.map((item) => [item.tagNumber, item]))

function loan(
  id: string,
  tagNumber: string,
  borrowerName: string,
  officeCode: string,
  releasedAt: string,
  dueAt: string,
): EquipmentLoan {
  return {
    id,
    equipmentId: equipmentByTag.get(tagNumber)!.id,
    borrowerName,
    officeCode,
    releasedAt,
    dueAt,
  }
}

export const equipmentLoans: EquipmentLoan[] = [
  loan('loan-01', 'ITSD-PRJ-014', 'Elenita S. Marquez', 'CBO', '2026-11-20T14:10:00+08:00', '2026-11-27T17:00:00+08:00'),
  loan('loan-02', 'ITSD-LPT-022', 'Noel S. Ramos', 'CAGO', '2026-11-15T09:30:00+08:00', '2026-11-25T17:00:00+08:00'),
  loan('loan-03', 'ITSD-AIO-009', 'Editha M. Lumanas', 'CCRO', '2026-11-22T10:20:00+08:00', '2026-11-29T17:00:00+08:00'),
  loan('loan-04', 'ITSD-PRN-031', 'Grace T. Villamor', 'CSWDO', '2026-11-24T13:45:00+08:00', '2026-12-05T17:00:00+08:00'),
  loan('loan-05', 'ITSD-LPT-029', 'Joey R. Magbanua', 'BPLO', '2026-11-28T14:05:00+08:00', '2026-12-08T17:00:00+08:00'),
]

/* -------------------------------------------------------------------------- */
/*  Service request seed data                                                 */
/* -------------------------------------------------------------------------- */

interface RequestSeed {
  date: string
  type: ServiceType
  status: RequestStatus
  repairStatus?: RepairStatus
  requester: string
  office: string
  title: string
  priority?: Priority
  techId?: string
  equipment?: string
  rejectionReason?: string
  remarks?: string
}

const seeds: RequestSeed[] = [
  { date: '2026-01-14T09:20:00+08:00', type: 'Hardware Repair', status: 'Completed', requester: 'Maria L. Santos', office: 'CTO', title: 'Desktop unit will not power on', equipment: 'Acer Veriton X2660G Desktop · ITSD-SYS-018', priority: 'Medium', techId: 't1' },
  { date: '2026-01-27T10:05:00+08:00', type: 'Equipment Borrowing', status: 'Completed', requester: 'Joel A. Padilla', office: 'CBO', title: 'Projector for budget orientation', equipment: 'Epson EB-X51 Projector · ITSD-PRJ-014', priority: 'Low' },
  { date: '2026-02-06T13:40:00+08:00', type: 'CCTV Review', status: 'Completed', requester: 'Ana Marie C. Lopez', office: 'CMO', title: 'Lobby incident footage review', priority: 'Medium', techId: 't5' },
  { date: '2026-02-18T08:35:00+08:00', type: 'Hardware Repair', status: 'Completed', requester: 'Robert S. Tan', office: 'CHO', title: 'Printer not detected by workstation', equipment: 'HP LaserJet Pro M404dn · ITSD-PRN-024', priority: 'Medium', techId: 't2' },
  { date: '2026-03-03T14:10:00+08:00', type: 'Equipment Borrowing', status: 'Rejected', requester: 'Grace T. Villamor', office: 'CSWDO', title: 'Borrowing of laptop for field work', equipment: 'Dell Latitude 3400 Laptop · ITSD-LPT-011', priority: 'Low', rejectionReason: 'All available laptops are committed to ongoing field operations. Please resubmit once the units are returned.' },
  { date: '2026-03-12T09:00:00+08:00', type: 'Hardware Repair', status: 'Completed', requester: 'Edgar M. Dizon', office: 'CEO', title: 'Monitor flickers intermittently', equipment: 'Dell P2422H Monitor · ITSD-MON-015', priority: 'Low', techId: 't4' },
  { date: '2026-03-25T11:25:00+08:00', type: 'CCTV Review', status: 'Completed', requester: 'Editha M. Lumanas', office: 'CCRO', title: 'Records room corridor incident', priority: 'High', techId: 't5' },
  { date: '2026-04-08T10:15:00+08:00', type: 'Hardware Repair', status: 'Completed', requester: 'Wilma C. Sarmiento', office: 'CAO', title: 'Printer paper jam and roller damage', equipment: 'Canon imageCLASS MF3010 · ITSD-PRN-031', priority: 'Medium', techId: 't1' },
  { date: '2026-04-22T15:30:00+08:00', type: 'Equipment Borrowing', status: 'Completed', requester: 'Joey R. Magbanua', office: 'BPLO', title: 'Projector for onsite permits', equipment: 'Epson EB-FH06 Projector · ITSD-PRJ-017', priority: 'Low' },
  { date: '2026-05-05T08:50:00+08:00', type: 'Hardware Repair', status: 'Completed', requester: 'Florentino G. Abalos', office: 'CASSO', title: 'System unit restarts unexpectedly', equipment: 'Lenovo ThinkCentre M70q · ITSD-SYS-021', priority: 'High', techId: 't2' },
  { date: '2026-05-19T13:05:00+08:00', type: 'CCTV Review', status: 'Completed', requester: 'Alex D. Tabios', office: 'CDRRMO', title: 'Vehicle incident at rear parking', priority: 'Medium', techId: 't5' },
  { date: '2026-06-02T09:45:00+08:00', type: 'Hardware Repair', status: 'Completed', requester: 'Ramon P. Bautista', office: 'CTO', title: 'Network port unresponsive', equipment: 'Workstation network port · ITSD-NET-004', priority: 'Medium', techId: 't3' },
  { date: '2026-06-09T10:20:00+08:00', type: 'Equipment Borrowing', status: 'Completed', requester: 'Liza M. Fernandez', office: 'CHO', title: 'All-in-one unit for outreach', equipment: 'HP ProOne 440 G6 All-in-One · ITSD-AIO-011', priority: 'Low' },
  { date: '2026-06-16T11:10:00+08:00', type: 'Hardware Repair', status: 'Cancelled', requester: 'Noel S. Ramos', office: 'CAGO', title: 'Laptop battery not charging', equipment: 'Acer TravelMate P214 · ITSD-LPT-029', priority: 'Low' },
  { date: '2026-06-24T14:35:00+08:00', type: 'CCTV Review', status: 'Completed', requester: 'Elenita S. Marquez', office: 'CBO', title: 'Review near cashiering area', priority: 'Medium', techId: 't5' },
  { date: '2026-07-02T08:25:00+08:00', type: 'Hardware Repair', status: 'Completed', requester: 'Victor A. Salazar', office: 'SP', title: 'UPS beeping continuously', equipment: 'APC Smart-UPS 1500VA · ITSD-UPS-006', priority: 'High', techId: 't1' },
  { date: '2026-07-08T09:55:00+08:00', type: 'Hardware Repair', status: 'Completed', requester: 'Marilou B. Cadiz', office: 'CENRO', title: 'Keyboard and mouse not responding', equipment: 'Logitech MK270 Combo · ITSD-ACC-012', priority: 'Low', techId: 't4' },
  { date: '2026-07-15T13:15:00+08:00', type: 'Equipment Borrowing', status: 'Completed', requester: 'Alma R. Dela Cruz', office: 'CMO', title: 'Projector for press conference', equipment: 'Epson EB-FH06 Projector · ITSD-PRJ-017', priority: 'Medium' },
  { date: '2026-07-21T10:40:00+08:00', type: 'CCTV Review', status: 'Completed', requester: 'Ana Marie C. Lopez', office: 'CMO', title: 'Missing documents at receiving area', priority: 'Medium', techId: 't5' },
  { date: '2026-07-29T15:00:00+08:00', type: 'Hardware Repair', status: 'Rejected', requester: 'Robert S. Tan', office: 'CHO', title: 'Request for replacement laptop', equipment: 'Dell Latitude 3400 · ITSD-LPT-011', priority: 'Low', rejectionReason: 'The unit is beyond economical repair and covered by the procurement plan. Endorse to the General Services Office for replacement.' },
  { date: '2026-08-04T09:10:00+08:00', type: 'Hardware Repair', status: 'Completed', requester: 'Grace T. Villamor', office: 'CSWDO', title: 'All-in-one unit overheating', equipment: 'HP ProOne 440 G6 · ITSD-AIO-011', priority: 'Medium', techId: 't2' },
  { date: '2026-08-11T14:20:00+08:00', type: 'Equipment Borrowing', status: 'Completed', requester: 'Alex D. Tabios', office: 'CDRRMO', title: 'Borrowing of system unit for training', equipment: 'Lenovo ThinkCentre M70q System Unit · ITSD-SYS-021', priority: 'Low' },
  { date: '2026-08-18T11:45:00+08:00', type: 'CCTV Review', status: 'Completed', requester: 'Editha M. Lumanas', office: 'CCRO', title: 'Satellite registration area review', priority: 'Low', techId: 't5' },
  { date: '2026-08-26T08:30:00+08:00', type: 'Hardware Repair', status: 'Completed', requester: 'Ramon P. Bautista', office: 'CTO', title: 'Workstation unable to boot', equipment: 'HP ProDesk 400 G7 · ITSD-SYS-026', priority: 'High', techId: 't1' },
  { date: '2026-09-03T09:40:00+08:00', type: 'Hardware Repair', status: 'Completed', requester: 'Liza M. Fernandez', office: 'CHO', title: 'Printer not printing in black', equipment: 'Epson L3210 Printer · ITSD-PRN-036', priority: 'Medium', techId: 't2' },
  { date: '2026-09-07T13:25:00+08:00', type: 'Equipment Borrowing', status: 'Completed', requester: 'Joel A. Padilla', office: 'CBO', title: 'Laptop for budget hearing', equipment: 'Dell Latitude 5440 Laptop · ITSD-LPT-022', priority: 'Medium' },
  { date: '2026-09-11T10:50:00+08:00', type: 'CCTV Review', status: 'Completed', requester: 'Joey R. Magbanua', office: 'BPLO', title: 'Review at licensing counter', priority: 'Medium', techId: 't5' },
  { date: '2026-09-16T08:15:00+08:00', type: 'Hardware Repair', status: 'Completed', requester: 'Wilma C. Sarmiento', office: 'CAO', title: 'Monitor has no display', equipment: 'Samsung S24R350 Monitor · ITSD-MON-041', priority: 'High', techId: 't4' },
  { date: '2026-09-22T15:10:00+08:00', type: 'Equipment Borrowing', status: 'Completed', requester: 'Noel S. Ramos', office: 'CAGO', title: "Projector for farmers' assembly", equipment: 'Epson EB-X51 Projector · ITSD-PRJ-014', priority: 'Low' },
  { date: '2026-09-29T09:30:00+08:00', type: 'Hardware Repair', status: 'Completed', requester: 'Edgar M. Dizon', office: 'CEO', title: 'Desktop slows down and restarts', equipment: 'Lenovo ThinkCentre M70q · ITSD-SYS-021', priority: 'Medium', techId: 't1' },
  { date: '2026-10-02T11:20:00+08:00', type: 'CCTV Review', status: 'Completed', requester: 'Alex D. Tabios', office: 'CDRRMO', title: 'Flood monitoring footage review', priority: 'High', techId: 't5' },
  { date: '2026-10-06T10:05:00+08:00', type: 'Hardware Repair', status: 'In Progress', requester: 'Maria L. Santos', office: 'CTO', title: 'Laptop battery not charging', equipment: 'Lenovo ThinkPad E14 · ITSD-LPT-027', priority: 'High', techId: 't2' },
  { date: '2026-10-09T14:45:00+08:00', type: 'Equipment Borrowing', status: 'Completed', requester: 'Grace T. Villamor', office: 'CSWDO', title: 'Borrowing of printer for onsite service', equipment: 'Canon imageCLASS MF3010 Printer · ITSD-PRN-031', priority: 'Low' },
  { date: '2026-10-13T08:55:00+08:00', type: 'Hardware Repair', status: 'In Progress', requester: 'Florentino G. Abalos', office: 'CASSO', title: 'System unit not detecting monitor', equipment: 'Acer Veriton X2660G · ITSD-SYS-018', priority: 'Medium', techId: 't1' },
  { date: '2026-10-16T09:25:00+08:00', type: 'CCTV Review', status: 'In Progress', requester: 'Robert S. Tan', office: 'CHO', title: 'Incident at health center entrance', priority: 'Medium', techId: 't3' },
  { date: '2026-10-20T13:35:00+08:00', type: 'Equipment Borrowing', status: 'Approved', requester: 'Liza M. Fernandez', office: 'CHO', title: 'All-in-one unit for barangay health drive', equipment: 'HP ProOne 440 G6 All-in-One · ITSD-AIO-011', priority: 'Medium' },
  { date: '2026-10-23T10:30:00+08:00', type: 'Hardware Repair', status: 'In Progress', requester: 'Victor A. Salazar', office: 'SP', title: 'Conference room projector has no signal', equipment: 'Epson EB-FH06 Projector · ITSD-PRJ-017', priority: 'High', techId: 't1' },
  { date: '2026-10-27T15:15:00+08:00', type: 'CCTV Review', status: 'Completed', requester: 'Ana Marie C. Lopez', office: 'CMO', title: 'Review of main entrance after hours', priority: 'Medium', techId: 't5' },
  { date: '2026-10-29T09:05:00+08:00', type: 'Equipment Borrowing', status: 'Rejected', requester: 'Marilou B. Cadiz', office: 'CENRO', title: 'Borrowing of three laptops for field inspection', equipment: 'Lenovo ThinkPad E14 Laptop × 3 · ITSD-LPT-027', priority: 'Low', rejectionReason: 'Only one laptop is available; this request requires three units. Please submit a staggered schedule.' },
  { date: '2026-11-03T11:40:00+08:00', type: 'Hardware Repair', status: 'In Progress', repairStatus: 'Awaiting Verification', requester: 'Joey R. Magbanua', office: 'BPLO', title: 'Printer jams on every print job', equipment: 'HP LaserJet Pro M404dn · ITSD-PRN-024', priority: 'Medium', techId: 't4' },
  { date: '2026-11-05T08:45:00+08:00', type: 'CCTV Review', status: 'Approved', requester: 'Editha M. Lumanas', office: 'CCRO', title: 'Review of records vault corridor', priority: 'High', techId: 't5', remarks: 'Awaiting client confirmation of the review schedule.' },
  { date: '2026-11-06T09:35:00+08:00', type: 'Hardware Repair', status: 'Completed', requester: 'Ramon P. Bautista', office: 'CTO', title: 'Laptop will not connect to Wi-Fi', equipment: 'Lenovo ThinkPad E14 · ITSD-LPT-027', priority: 'Medium', techId: 't3' },
  { date: '2026-11-09T10:25:00+08:00', type: 'Equipment Borrowing', status: 'Approved', requester: 'Alex D. Tabios', office: 'CDRRMO', title: 'Borrowing of projector for disaster drill briefing', equipment: 'Epson EB-FH06 Projector · ITSD-PRJ-017', priority: 'Medium' },
  { date: '2026-11-12T14:05:00+08:00', type: 'Hardware Repair', status: 'Pending', requester: 'Joel A. Padilla', office: 'CBO', title: 'Desktop unit will not power on', equipment: 'HP ProDesk 400 G7 · ITSD-SYS-026', priority: 'High' },
  { date: '2026-11-13T09:50:00+08:00', type: 'CCTV Review', status: 'Pending', requester: 'Grace T. Villamor', office: 'CSWDO', title: 'Review of footage near day-care center', priority: 'Medium' },
  { date: '2026-11-14T10:10:00+08:00', type: 'Hardware Repair', status: 'Completed', requester: 'Liza M. Fernandez', office: 'CHO', title: 'Printer not detected after update', equipment: 'Epson L3210 Printer · ITSD-PRN-036', priority: 'Medium', techId: 't2' },
  { date: '2026-11-17T13:10:00+08:00', type: 'Equipment Borrowing', status: 'Pending', requester: 'Ramon P. Bautista', office: 'CTO', title: 'Borrowing of projector for tax campaign', equipment: 'Epson EB-X51 Projector · ITSD-PRJ-014', priority: 'Medium' },
  { date: '2026-11-19T10:35:00+08:00', type: 'Hardware Repair', status: 'In Progress', repairStatus: 'Awaiting Verification', requester: 'Wilma C. Sarmiento', office: 'CAO', title: 'Monitor flickers during voucher processing', equipment: 'Dell P2422H Monitor · ITSD-MON-015', priority: 'Medium', techId: 't2' },
  { date: '2026-11-20T08:20:00+08:00', type: 'Hardware Repair', status: 'Approved', repairStatus: 'Assigned', requester: 'Edgar M. Dizon', office: 'CEO', title: 'Network port in Room 204 unresponsive', equipment: 'Network port · ITSD-NET-011', priority: 'High', techId: 't3' },
  { date: '2026-11-21T09:10:00+08:00', type: 'Hardware Repair', status: 'Approved', repairStatus: 'Approved', requester: 'Florentino G. Abalos', office: 'CASSO', title: 'System unit shuts down during tax mapping', equipment: 'Lenovo ThinkCentre M70q · ITSD-SYS-021', priority: 'Urgent', remarks: 'Approved for immediate technician assignment.' },
  { date: '2026-11-23T11:55:00+08:00', type: 'CCTV Review', status: 'Approved', requester: 'Liza M. Fernandez', office: 'CHO', title: 'Requested review of pharmacy area', priority: 'Medium', techId: 't5', remarks: 'Reviewed with the ITSD CCTV custodian; footage access limited to authorized personnel.' },
  { date: '2026-11-24T09:15:00+08:00', type: 'Equipment Borrowing', status: 'Pending', requester: 'Alma R. Dela Cruz', office: 'CMO', title: 'Borrowing of laptop for press coverage', equipment: 'Dell Latitude 5440 Laptop · ITSD-LPT-022', priority: 'Low' },
  { date: '2026-11-25T10:45:00+08:00', type: 'Hardware Repair', status: 'Pending', requester: 'Ana Marie C. Lopez', office: 'CMO', title: 'Laptop battery not charging', equipment: 'Lenovo ThinkPad E14 · ITSD-LPT-027', priority: 'Medium' },
  { date: '2026-11-26T13:30:00+08:00', type: 'CCTV Review', status: 'Pending', requester: 'Alex D. Tabios', office: 'CDRRMO', title: 'Review of riverbank sensor area', priority: 'High' },
  { date: '2026-11-27T09:05:00+08:00', type: 'Hardware Repair', status: 'Pending', requester: 'Marilou B. Cadiz', office: 'CENRO', title: 'Printer driver installation error', equipment: 'Canon imageCLASS MF3010 · ITSD-PRN-031', priority: 'Low' },
  { date: '2026-11-28T14:25:00+08:00', type: 'Equipment Borrowing', status: 'Pending', requester: 'Joey R. Magbanua', office: 'BPLO', title: 'Borrowing of all-in-one unit for satellite office', equipment: 'HP ProOne 440 G6 All-in-One · ITSD-AIO-011', priority: 'Medium' },
  { date: '2026-11-30T08:40:00+08:00', type: 'Hardware Repair', status: 'Pending', requester: 'Grace T. Villamor', office: 'CSWDO', title: 'Desktop monitor has no display', equipment: 'Samsung S24R350 Monitor · ITSD-MON-041', priority: 'Medium' },
  { date: '2026-12-01T08:12:00+08:00', type: 'CCTV Review', status: 'Pending', requester: 'Editha M. Lumanas', office: 'CCRO', title: 'Review of footage at civil registry counter', priority: 'High', remarks: 'Requires confirmation of the exact camera and time window before scheduling. Privacy clearance required.' },
]

const cctvLocations: Record<string, { location: string; camera: string }> = {
  CMO: { location: 'City Hall Main Lobby, Ground Floor', camera: 'CAM-01' },
  CTO: { location: 'Treasury Counter, Ground Floor', camera: 'CAM-03' },
  CHO: { location: 'City Health Center Entrance', camera: 'CAM-07' },
  CAGO: { location: 'Agriculture Field Office, Annex', camera: 'CAM-13' },
  CEO: { location: 'Rear Parking Area, City Hall Compound', camera: 'CAM-12' },
  CSWDO: { location: 'Day-care Center Hallway, Annex', camera: 'CAM-09' },
  CBO: { location: 'Budget Office Corridor, Second Floor', camera: 'CAM-05' },
  SP: { location: 'Session Hall Lobby, Legislative Building', camera: 'CAM-06' },
  CCRO: { location: 'Civil Registry Counter, Ground Floor', camera: 'CAM-08' },
  CASSO: { location: "Assessor's Records Area, Second Floor", camera: 'CAM-15' },
  CAO: { location: 'Accounting Vault Corridor, Second Floor', camera: 'CAM-14' },
  BPLO: { location: 'Licensing Counter, Ground Floor', camera: 'CAM-04' },
  CDRRMO: { location: 'Operations Center and Riverbank Sensor Area', camera: 'CAM-11' },
  CENRO: { location: 'CENR Records Room, Annex', camera: 'CAM-10' },
}

const mobilePool = [
  '0917 845 2210',
  '0918 302 7741',
  '0917 664 2088',
  '0920 556 8813',
  '0919 203 7741',
  '0917 887 2245',
  '0918 441 0962',
  '0921 334 8890',
  '0917 230 5578',
  '0920 774 1182',
]

const diagnosisPool = [
  'Defective power supply unit causing intermittent shutdowns.',
  'Corrupted operating system files and outdated device drivers.',
  'Loose RAM module and accumulated dust on internal components.',
  'Worn printer roller assembly and dried ink deposits.',
  'Failing storage drive with bad sectors.',
  'Damaged display cable and unstable monitor connection.',
  'Faulty network interface card.',
  'Declining laptop battery health; no longer holds charge.',
]

const actionPool = [
  'Replaced the power supply unit and completed a 24-hour burn-in test.',
  'Reinstalled the operating system, restored office applications and updated drivers.',
  'Reseated the RAM module, cleaned the unit and ran full diagnostics.',
  'Replaced the roller assembly and performed a test print cycle.',
  'Cloned the failing drive to a new SSD and restored user data.',
  'Replaced the display cable and verified output stability for 48 hours.',
  'Replaced the network interface card and confirmed connectivity.',
  'Replaced the battery pack and calibrated the power management controller.',
]

const partsPool = [
  '450W ATX Power Supply Unit (1 pc)',
  'None — OS reinstallation and driver recovery only',
  'None — RAM reseated, thermal paste reapplied',
  'Pickup & Separation Roller Kit (1 set)',
  '512GB NVMe SSD (1 pc)',
  '1.8m DisplayPort Cable (1 pc)',
  'Gigabit PCIe Network Interface Card (1 pc)',
  '3-Cell 45Wh Replacement Battery Pack (1 pc)',
]

const feedbackPool = [
  'Unit passed 24-hour stability and power-cycling verification; ready for turnover.',
  'System verified against City Hall domain and office apps; advised regular backups.',
  'Dust buildup was severe; recommended quarterly preventive cleaning schedule.',
  'Completed 30-page continuous test print with zero paper jams.',
  'User documents migrated intact; drive health now at 100%.',
  'Display remained stable across 48-hour voucher workstation stress test.',
  'Wired LAN throughput tested at 1Gbps on Room 204 patch panel.',
  'Battery charges cleanly to 100% and holds normal discharge curve.',
]

function deriveCategory(seed: RequestSeed): RequestCategory {
  if (seed.type === 'CCTV Review') return 'CCTV Surveillance'
  const text = `${seed.equipment ?? ''} ${seed.title}`.toLowerCase()
  if (text.includes('printer') || text.includes('laserjet') || text.includes('epson l') || text.includes('imageclass')) return 'Printer'
  if (text.includes('projector') || text.includes('eb-')) return 'Projector'
  if (text.includes('laptop') || text.includes('latitude') || text.includes('thinkpad') || text.includes('travelmate')) return 'Laptop'
  if (text.includes('all-in-one') || text.includes('proone') || text.includes('a70z')) return 'All-in-One Computer'
  if (text.includes('monitor') || text.includes('p2422h') || text.includes('s24r350')) return 'Monitor'
  if (text.includes('network')) return 'Network & Connectivity'
  if (text.includes('keyboard') || text.includes('mouse') || text.includes('logitech')) return 'Accessories'
  if (text.includes('system unit') || text.includes('desktop') || text.includes('workstation') || text.includes('veriton') || text.includes('prodesk') || text.includes('thinkcentre')) return 'System Unit'
  return 'Other'
}

function findEquipmentIdFromLabel(label?: string): string | undefined {
  if (!label) return undefined
  const match = label.match(/ITSD-[A-Z]+-\d+/)
  if (!match) return undefined
  return equipmentByTag.get(match[0])?.id
}

function resolveRepairStatus(seed: RequestSeed): RepairStatus | undefined {
  if (seed.type !== 'Hardware Repair') return undefined
  if (seed.repairStatus) return seed.repairStatus
  switch (seed.status) {
    case 'Pending':
      return 'Pending Review'
    case 'Approved':
      return seed.techId ? 'Assigned' : 'Approved'
    case 'In Progress':
      return 'In Progress'
    case 'Completed':
      return 'Completed'
    case 'Rejected':
      return 'Rejected'
    case 'Cancelled':
      return 'Cancelled'
  }
}

function resolveCctvStatus(seed: RequestSeed): CctvStatus | undefined {
  if (seed.type !== 'CCTV Review') return undefined
  switch (seed.status) {
    case 'Pending':
      return 'Pending Review'
    case 'Approved':
      return seed.techId ? 'Scheduled' : 'Approved'
    case 'In Progress':
      return 'In Review'
    case 'Completed':
      return 'Completed'
    case 'Rejected':
      return 'Rejected'
    case 'Cancelled':
      return 'Cancelled'
  }
}

function resolveBorrowingStatus(seed: RequestSeed): BorrowingStatus | undefined {
  if (seed.type !== 'Equipment Borrowing') return undefined
  switch (seed.status) {
    case 'Pending':
      return 'Pending Review'
    case 'Approved':
      return 'Approved'
    case 'In Progress':
      return 'Released'
    case 'Completed':
      return 'Completed'
    case 'Rejected':
      return 'Rejected'
    case 'Cancelled':
      return 'Cancelled'
  }
}

function buildEmail(name: string): string {
  const parts = name
    .replace(/(Dr\.|Engr\.|Atty\.|Hon\.|Mr\.|Ms\.)/g, '')
    .trim()
    .split(/\s+/)
    .filter((part) => part && !part.endsWith('.'))
  const first = (parts[0] ?? 'office').toLowerCase().replace(/[^a-z]/g, '')
  const last = (parts[parts.length - 1] ?? 'user').toLowerCase().replace(/[^a-z]/g, '')
  return `${first}.${last}@valencia.gov.ph`
}

function buildDetails(seed: RequestSeed, equipmentLabel: string): string {
  switch (seed.type) {
    case 'Hardware Repair':
      return `${seed.title}. The unit is assigned to the ${officeByCode.get(seed.office)!.shortName} and is currently in active use. The requesting office is asking for inspection, diagnosis and repair of the reported hardware issue.`
    case 'CCTV Review':
      return `${seed.title}. The requesting office needs to establish the sequence of events for an official report. Footage access is limited to authorized ITSD personnel and the designated office representative.`
    case 'Equipment Borrowing':
      return `Formal request for the use of ${equipmentLabel} for ${seed.title.toLowerCase()}. The equipment will be handled by authorized personnel of the ${officeByCode.get(seed.office)!.shortName} and returned on the committed date.`
    default:
      return seed.title
  }
}

function buildHistory(request: Omit<ServiceRequest, 'history' | 'updatedAt'>): RequestHistoryEntry[] {
  const entries: RequestHistoryEntry[] = []
  let sequence = 0
  const push = (label: string, actor: string, timestamp: string, tone: RequestHistoryEntry['tone'], note?: string) => {
    sequence += 1
    entries.push({
      id: `${request.id}-h${String(sequence).padStart(2, '0')}`,
      label,
      actor,
      timestamp,
      tone,
      note,
    })
  }

  push('Request submitted', request.requesterName, request.submittedAt, 'submitted')

  if (request.status === 'Cancelled') {
    push('Request cancelled by requester', request.requesterName, addHours(request.submittedAt, 27), 'cancelled')
    return entries
  }

  if (request.status === 'Pending') return entries

  const reviewedAt = addHours(request.submittedAt, 3)
  push('Request reviewed by ITSD', administrator.name, reviewedAt, 'review')

  if (request.status === 'Rejected') {
    push('Request rejected', administrator.name, addHours(reviewedAt, 4), 'rejected', request.rejectionReason)
    return entries
  }

  const approvedAt = addHours(reviewedAt, 8)
  push('Request approved', administrator.name, approvedAt, 'approved')

  if (request.status === 'Approved' && request.repairStatus !== 'Assigned') return entries

  const technician = request.assignedTechnicianId ? technicianById.get(request.assignedTechnicianId) : undefined
  const assignedAt = request.assignedAt ?? addDays(approvedAt, 1, 9, 30)
  const inProgressAt = addDays(assignedAt, 1, 8, 45)
  const techName = technician?.name ?? 'Assigned ITSD personnel'

  if (request.type === 'Hardware Repair') {
    if (request.assignedTechnicianId) {
      push('Technician assigned', administrator.name, assignedAt, 'assigned', `${techName} assigned to inspect and repair the unit.`)
    }
    if (request.repairStatus === 'Assigned') return entries
    push('Work in progress', techName, inProgressAt, 'work', 'Diagnostics and hardware servicing underway.')
    if (request.repairStatus === 'Awaiting Verification') {
      const reportAt = request.reportSubmittedAt ?? addDays(inProgressAt, 2, 14, 10)
      push('Completion report submitted', techName, reportAt, 'completed', request.actionTaken)
      return entries
    }
    if (request.status === 'Completed') {
      const completedAt = request.reportSubmittedAt ?? addDays(inProgressAt, 2, 14, 10)
      push('Completion report submitted', techName, completedAt, 'completed', request.actionTaken)
      push('Completion verified and request closed', administrator.name, request.verifiedAt ?? addDays(completedAt, 1, 10, 15), 'verified', request.verificationRemarks)
    }
    return entries
  }

  if (request.type === 'CCTV Review') {
    const scheduledAt = addDays(approvedAt, 1, 10, 0)
    push('Review schedule confirmed', administrator.name, scheduledAt, 'scheduled', `${techName} assigned as ITSD custodian for the footage review.`)
    if (request.status === 'Completed') {
      const reviewed = addDays(scheduledAt, 1, 14, 30)
      push('Client review completed', adminOrTech(techName), reviewed, 'completed', 'Footage reviewed with the authorized office representative.')
      push('Acknowledgment verified and request closed', administrator.name, addDays(reviewed, 1, 9, 20), 'verified', 'Client signed the review acknowledgment form.')
    } else {
      push('Review in progress', techName, addDays(scheduledAt, 1, 9, 0), 'work', 'Awaiting completion of the client review session.')
    }
    return entries
  }

  const releasedAt = request.releasedAt ?? addDays(approvedAt, 1, 9, 0)
  push('Borrower slip signed and equipment released', administrator.name, releasedAt, 'released', request.equipment)
  if (request.status === 'Completed') {
    const returnedAt = request.returnedAt ?? addDays(releasedAt, 4, 15, 30)
    push('Equipment returned', request.requesterName, returnedAt, 'returned')
    push('Return verified and transaction closed', administrator.name, addDays(returnedAt, 1, 9, 45), 'verified', request.returnCondition)
  }
  return entries
}

function adminOrTech(name: string): string {
  return name || administrator.name
}

const sortedSeeds = [...seeds].sort(
  (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
)

export const serviceRequests: ServiceRequest[] = sortedSeeds.map((seed, index) => {
  const office = officeByCode.get(seed.office)!
  const equipmentLabel = seed.equipment ?? 'ITSD equipment'
  const cctv = seed.type === 'CCTV Review' ? cctvLocations[seed.office] : undefined
  const repairStatus = resolveRepairStatus(seed)
  const cctvStatus = resolveCctvStatus(seed)
  const borrowingStatus = resolveBorrowingStatus(seed)
  const isCompletedRepair = seed.type === 'Hardware Repair' && seed.status === 'Completed'
  const hasRepairReport =
    seed.type === 'Hardware Repair' &&
    (repairStatus === 'Awaiting Verification' || repairStatus === 'Completed')
  const isCompletedBorrowing = seed.type === 'Equipment Borrowing' && seed.status === 'Completed'
  const isCompletedCctv = seed.type === 'CCTV Review' && seed.status === 'Completed'
  const approvedAt = addHours(seed.date, 11)
  const assignedAt = seed.techId ? addDays(approvedAt, 1, 9, 30) : undefined
  const reportSubmittedAt = hasRepairReport ? addDays(assignedAt ?? seed.date, 3, 14, 10) : undefined
  const verifiedAt = isCompletedRepair ? addDays(reportSubmittedAt ?? seed.date, 1, 10, 15) : undefined
  const incidentIso = seed.type === 'CCTV Review' ? addDays(seed.date, -1, 14, 15) : undefined

  const base: Omit<ServiceRequest, 'history' | 'updatedAt'> = {
    id: `req-${String(index + 1).padStart(3, '0')}`,
    ticketNumber: `SR-2026-${String(1001 + index)}`,
    type: seed.type,
    status: seed.status,
    repairStatus,
    cctvStatus,
    borrowingStatus,
    category: deriveCategory(seed),
    priority: seed.priority ?? 'Medium',
    requesterName: seed.requester,
    officeCode: office.code,
    officeName: office.name,
    contactNumber: mobilePool[index % mobilePool.length],
    telephoneNumber: office.contact,
    email: buildEmail(seed.requester),
    ibrNumber: `IBR-2026-${String(2001 + index)}`,
    submittedAt: seed.date,
    summary: seed.title,
    details: buildDetails(seed, equipmentLabel),
    equipment: seed.equipment ?? (seed.type === 'CCTV Review' ? `${cctv?.camera} · CCTV Recording System` : undefined),
    equipmentId: findEquipmentIdFromLabel(seed.equipment),
    powerCord: seed.type === 'Hardware Repair' ? (index % 3 === 0 ? 'Not Available' : 'Available') : undefined,
    powerLevel:
      seed.type === 'Hardware Repair' ? (index % 4 === 0 ? 'Fluctuating' : 'Stable') : undefined,
    incidentDate: incidentIso ? incidentIso.slice(0, 10) : undefined,
    incidentTime: seed.type === 'CCTV Review' ? '14:15' : undefined,
    cctvLocation: cctv?.location,
    cameraId: cctv?.camera,
    purpose: seed.type === 'CCTV Review' ? seed.title : seed.type === 'Equipment Borrowing' ? seed.title : undefined,
    activity: seed.type === 'Equipment Borrowing' ? seed.title : undefined,
    preferredSchedule: seed.type === 'CCTV Review' ? addDays(seed.date, 3, 10, 0) : undefined,
    scheduledAt:
      seed.type === 'CCTV Review' && (cctvStatus === 'Scheduled' || cctvStatus === 'In Review' || cctvStatus === 'Completed')
        ? addDays(seed.date, 3, 10, 0)
        : undefined,
    expectedReturn: seed.type === 'Equipment Borrowing' ? addDays(seed.date, 7, 17, 0) : undefined,
    assignedTechnicianId: seed.techId,
    assignedAt,
    diagnosis: hasRepairReport ? diagnosisPool[index % diagnosisPool.length] : undefined,
    actionTaken: hasRepairReport ? actionPool[index % actionPool.length] : undefined,
    partsReplaced: hasRepairReport ? partsPool[index % partsPool.length] : undefined,
    technicianFeedback: hasRepairReport ? feedbackPool[index % feedbackPool.length] : undefined,
    reportSubmittedAt,
    verifiedAt: isCompletedRepair
      ? verifiedAt
      : isCompletedCctv || isCompletedBorrowing
        ? addDays(seed.date, 5, 16, 0)
        : undefined,
    verifiedBy: isCompletedRepair || isCompletedCctv || isCompletedBorrowing ? administrator.name : undefined,
    verificationRemarks: isCompletedRepair
      ? 'Repair verified functional and cleared for return to the requesting office.'
      : isCompletedCctv
        ? 'Client review acknowledgment form verified and archived.'
        : isCompletedBorrowing
          ? 'Returned equipment verified in good working condition.'
          : undefined,
    clientAcknowledged: isCompletedCctv ? true : undefined,
    acknowledgedAt: isCompletedCctv ? addDays(seed.date, 4, 14, 30) : undefined,
    acknowledgedBy: isCompletedCctv ? seed.requester : undefined,
    cctvSessionNotes: isCompletedCctv
      ? 'Footage reviewed onsite with ITSD custodian; no unauthorized copies released.'
      : undefined,
    formalLetterRef:
      seed.type === 'Equipment Borrowing'
        ? `LTR-${office.code}-2026-${String(101 + index)}`
        : undefined,
    recommendedApproval:
      seed.type === 'Equipment Borrowing' && seed.status !== 'Pending' && seed.status !== 'Rejected'
        ? 'ITSD Division Head'
        : undefined,
    borrowerSlipSigned: isCompletedBorrowing ? true : undefined,
    borrowedSignature: isCompletedBorrowing ? seed.requester : undefined,
    returnedSignature: isCompletedBorrowing ? seed.requester : undefined,
    releasedAt: isCompletedBorrowing ? addDays(seed.date, 1, 9, 30) : undefined,
    returnedAt: isCompletedBorrowing ? addDays(seed.date, 5, 15, 0) : undefined,
    returnCondition: isCompletedBorrowing ? 'Returned in good condition with complete accessories.' : undefined,
    adminRemarks:
      seed.remarks ??
      (seed.status === 'Rejected'
        ? seed.rejectionReason
        : seed.status === 'Completed'
          ? 'Completion report reviewed and verified by ITSD administration.'
          : repairStatus === 'Awaiting Verification'
            ? 'Technician submitted completion report; awaiting administrative verification.'
            : seed.status === 'In Progress'
              ? 'Technician assignment coordinated with the requesting office.'
              : seed.status === 'Approved'
                ? 'Approved for scheduling and assignment.'
                : seed.status === 'Cancelled'
                  ? 'Withdrawn by the requesting office.'
                  : undefined),
    rejectionReason: seed.rejectionReason,
    cancellationReason: seed.status === 'Cancelled' ? 'Withdrawn by the requesting office prior to dispatch.' : undefined,
  }

  const history = buildHistory(base)
  const updatedAt = history.length > 0 ? history[history.length - 1].timestamp : seed.date

  return { ...base, history, updatedAt }
})

/* -------------------------------------------------------------------------- */
/*  Notifications & administrative activity                                   */
/* -------------------------------------------------------------------------- */

function minutesAgo(minutes: number): string {
  return new Date(NOW.getTime() - minutes * 60000).toISOString()
}

function findLatestRequest(predicate: (request: ServiceRequest) => boolean): ServiceRequest {
  const match = [...serviceRequests].reverse().find(predicate)
  return match ?? serviceRequests[serviceRequests.length - 1]
}

const pendingBorrowing = findLatestRequest(
  (request) => request.type === 'Equipment Borrowing' && request.status === 'Pending',
)
const activeRepair = findLatestRequest(
  (request) => request.type === 'Hardware Repair' && request.status === 'In Progress',
)
const scheduledCctv = findLatestRequest(
  (request) =>
    request.type === 'CCTV Review' && (request.status === 'Approved' || request.status === 'In Progress'),
)
const overdueLaptop = equipmentByTag.get('ITSD-LPT-022')!
const approvedBorrowing = findLatestRequest(
  (request) => request.type === 'Equipment Borrowing' && request.status === 'Approved',
)
const latestCctv = findLatestRequest(
  (request) => request.type === 'CCTV Review' && request.status === 'Pending',
)
const latestRequest = serviceRequests[serviceRequests.length - 1]

export const initialNotifications: AppNotification[] = [
  {
    id: 'ntf-01',
    title: 'New borrowing request received',
    body: `${pendingBorrowing.officeName} requested ${pendingBorrowing.equipment ?? 'ITSD equipment'}. Review the formal letter and equipment availability.`,
    category: 'Service Requests',
    timestamp: minutesAgo(14),
    read: false,
    requestId: pendingBorrowing.id,
    route: '/ticketing/equipment-borrowing',
  },
  {
    id: 'ntf-02',
    title: 'Repair report awaiting verification',
    body: `${technicianById.get(activeRepair.assignedTechnicianId ?? 't2')?.name ?? 'A technician'} submitted completion details for ${activeRepair.ticketNumber}.`,
    category: 'Repairs',
    timestamp: minutesAgo(62),
    read: false,
    requestId: activeRepair.id,
    route: '/ticketing/repair-management',
  },
  {
    id: 'ntf-03',
    title: 'CCTV review scheduled',
    body: `Review for ${scheduledCctv.ticketNumber} is scheduled on ${formatDateShort(
      scheduledCctv.preferredSchedule ?? NOW.toISOString(),
    )} at ${formatTime(scheduledCctv.preferredSchedule ?? NOW.toISOString())}.`,
    category: 'CCTV',
    timestamp: minutesAgo(186),
    read: false,
    requestId: scheduledCctv.id,
    route: '/ticketing/cctv-review',
  },
  {
    id: 'ntf-04',
    title: 'Equipment return overdue',
    body: `${overdueLaptop.name} (${overdueLaptop.tagNumber}) from City Agriculture Office is past its return date.`,
    category: 'Equipment',
    timestamp: minutesAgo(320),
    read: false,
    route: '/ticketing/equipment-borrowing',
  },
  {
    id: 'ntf-05',
    title: 'Service request approved',
    body: `${approvedBorrowing.ticketNumber} was approved and is ready for the borrower slip.`,
    category: 'Approvals',
    timestamp: addHours(NOW.toISOString(), -9),
    read: true,
    requestId: approvedBorrowing.id,
    route: '/ticketing/service-requests',
  },
  {
    id: 'ntf-06',
    title: 'New CCTV review request',
    body: `${latestCctv.officeName} submitted ${latestCctv.ticketNumber} for administrative review.`,
    category: 'Service Requests',
    timestamp: addHours(NOW.toISOString(), -26),
    read: true,
    requestId: latestCctv.id,
    route: '/ticketing/cctv-review',
  },
  {
    id: 'ntf-07',
    title: 'Equipment released',
    body: `Laptop ITSD-LPT-029 was released to BPLO after the borrower slip was signed.`,
    category: 'Equipment',
    timestamp: addHours(NOW.toISOString(), -78),
    read: true,
    route: '/ticketing/equipment-borrowing',
  },
]

export const initialActivities: Activity[] = [
  {
    id: 'act-01',
    actor: administrator.name,
    action: 'Updated office contact details',
    module: 'Office Management',
    record: 'City Health Office',
    timestamp: '2026-12-01T09:58:00+08:00',
    tone: 'update',
  },
  {
    id: 'act-02',
    actor: administrator.name,
    action: 'Added an administrative remark',
    module: 'Service Requests',
    record: latestRequest.ticketNumber,
    timestamp: '2026-12-01T09:22:00+08:00',
    tone: 'review',
    requestId: latestRequest.id,
  },
  {
    id: 'act-03',
    actor: administrator.name,
    action: 'Reviewed an incoming CCTV request',
    module: 'CCTV Review',
    record: latestCctv.ticketNumber,
    timestamp: '2026-12-01T08:48:00+08:00',
    tone: 'review',
    requestId: latestCctv.id,
  },
  {
    id: 'act-04',
    actor: 'Marielle D. Ong',
    action: 'Released borrowed equipment',
    module: 'Equipment Borrowing',
    record: 'ITSD-LPT-029 · BPLO',
    timestamp: '2026-11-28T14:06:00+08:00',
    tone: 'release',
  },
  {
    id: 'act-05',
    actor: administrator.name,
    action: 'Scheduled a CCTV review',
    module: 'CCTV Review',
    record: scheduledCctv.ticketNumber,
    timestamp: '2026-11-27T16:20:00+08:00',
    tone: 'schedule',
    requestId: scheduledCctv.id,
  },
  {
    id: 'act-06',
    actor: administrator.name,
    action: 'Verified a repair completion report',
    module: 'Repair Management',
    record: findLatestRequest(
      (request) => request.type === 'Hardware Repair' && request.status === 'Completed',
    ).ticketNumber,
    timestamp: '2026-11-20T10:30:00+08:00',
    tone: 'verify',
  },
]

export const initialAuditLogs: AuditLogEntry[] = [
  {
    id: 'AUD-2026-0006',
    actor: administrator.name,
    action: 'Updated office contact details',
    module: 'Office Management',
    record: 'City Health Office',
    previousValue: '(088) 555-0199',
    newValue: '(088) 555-0103',
    timestamp: '2026-12-01T09:58:00+08:00',
    remarks: 'Confirmed updated office landline.',
  },
  {
    id: 'AUD-2026-0005',
    actor: administrator.name,
    action: 'Added administrative remark',
    module: 'Service Requests',
    record: latestRequest.ticketNumber,
    previousValue: 'None',
    newValue: latestRequest.adminRemarks ?? 'Remark added',
    timestamp: '2026-12-01T09:22:00+08:00',
    requestId: latestRequest.id,
  },
  {
    id: 'AUD-2026-0004',
    actor: administrator.name,
    action: 'Assigned technician to repair request',
    module: 'Repair Management',
    record: findLatestRequest((r) => r.repairStatus === 'Assigned').ticketNumber,
    previousValue: 'Unassigned',
    newValue: 'Kier D. Salazar',
    timestamp: '2026-11-21T09:30:00+08:00',
    remarks: 'Assigned network technician for Room 204 inspection.',
  },
  {
    id: 'AUD-2026-0003',
    actor: administrator.name,
    action: 'Verified repair completion report',
    module: 'Repair Management',
    record: findLatestRequest(
      (request) => request.type === 'Hardware Repair' && request.status === 'Completed',
    ).ticketNumber,
    previousValue: 'Awaiting Verification',
    newValue: 'Completed',
    timestamp: '2026-11-20T10:30:00+08:00',
    remarks: 'Repair verified functional and cleared for return.',
  },
]

/* -------------------------------------------------------------------------- */
/*  Lookup helpers                                                            */
/* -------------------------------------------------------------------------- */

export function getTechnician(id?: string): Technician | undefined {
  return id ? technicianById.get(id) : undefined
}

export function getOffice(code: string): Office | undefined {
  return officeByCode.get(code)
}

export function getEquipment(id: string): Equipment | undefined {
  return equipment.find((item) => item.id === id)
}

export const OVERDUE_LOANS = equipmentLoans.filter((item) => !item.returnedAt && new Date(item.dueAt) < NOW)

export const initialSettings: SystemSettings = {
  systemName: 'ITSD Admin Management System',
  divisionName: 'Information Technology Services Division (ITSD)',
  organizationName: 'City Government of Valencia, Bukidnon',
  organizationAddress: 'City Hall Compound, Poblacion, Valencia City, Bukidnon 8709',
  officialContact: '(088) 555-0100',
  officialEmail: 'itsd@valencia.gov.ph',
  documentNumbering: {
    serviceRequestPrefix: 'SR',
    ibrPrefix: 'IBR',
    parPrefix: 'PAR',
    auditLogPrefix: 'AUD',
    includeYear: true,
  },
  serviceCategories: ['Hardware Repair', 'CCTV Review', 'Equipment Borrowing'],
  equipmentCategories: [
    'System Unit',
    'Monitor',
    'Laptop',
    'All-in-One Computer',
    'Printer',
    'Projector',
    'Accessories',
    'Other',
  ],
  requestPriorities: ['Low', 'Medium', 'High', 'Urgent'],
  requestStatuses: ['Pending', 'Approved', 'In Progress', 'Completed', 'Rejected', 'Cancelled'],
  notifications: {
    newServiceRequests: true,
    pendingApprovals: true,
    technicianAssignments: true,
    completedRepairs: true,
    upcomingCctvReviews: true,
    equipmentDueDates: true,
    overdueReturns: true,
    inventoryChanges: true,
  },
}
