// Fixed lists and constants shared by every other script.

const DEPARTMENTS = [
  'Administration',
  'Customer Service',
  'Engineering',
  'Finance',
  'Human Resources',
  'IT',
  'Legal',
  'Operations',
  'Sales & Marketing',
  'Other'
];

const EXIT_TYPES = ['Resignation', 'Termination', 'End of Contract', 'Other'];

const CLEARANCE_ITEMS = [
  { key: 'handover', label: 'Handover' },
  { key: 'manager', label: 'Manager' },
  { key: 'it', label: 'IT' },
  { key: 'admin', label: 'Admin' },
  { key: 'finance', label: 'Finance' },
  { key: 'hr', label: 'HR' }
];

const STATUS = {
  NOT_STARTED: 'Not Started',
  IN_PROGRESS: 'In Progress',
  READY: 'Ready for Final Pay',
  CLOSED: 'Closed'
};

const STORAGE_KEY = 'dokitami.offboarding.v1';

const FINAL_PAY_NOTICE =
  'Final pay will be paid when salaries are paid, except where stated otherwise by Management.';

if (typeof module !== 'undefined') {
  module.exports = { DEPARTMENTS, EXIT_TYPES, CLEARANCE_ITEMS, STATUS, STORAGE_KEY, FINAL_PAY_NOTICE };
}
