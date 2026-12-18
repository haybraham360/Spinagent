// The Add / Edit employee form: reading, validating and filling it.

const employeeForm = {
  form: () => document.getElementById('employee-form'),
  field: (name) => document.getElementById('field-' + name)
};

const FORM_FIELDS = ['name', 'department', 'exitType', 'lastWorkingDay'];

function setupEmployeeForm() {
  fillSelect(employeeForm.field('department'), DEPARTMENTS, 'Choose department');
  fillSelect(employeeForm.field('exitType'), EXIT_TYPES, 'Choose exit type');
}

function readEmployeeForm() {
  const values = {
    name: employeeForm.field('name').value.trim().replace(/\s+/g, ' '),
    department: employeeForm.field('department').value,
    exitType: employeeForm.field('exitType').value,
    lastWorkingDay: employeeForm.field('lastWorkingDay').value
  };
  return { values, errors: validateEmployee(values) };
}

function validateEmployee(values) {
  const errors = {};
  if (!values.name) errors.name = 'Enter the employee\'s full name.';
  if (!DEPARTMENTS.includes(values.department)) errors.department = 'Choose a department.';
  if (!EXIT_TYPES.includes(values.exitType)) errors.exitType = 'Choose an exit type.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.lastWorkingDay)) errors.lastWorkingDay = 'Choose the last working day.';
  return errors;
}

function showFormErrors(errors) {
  FORM_FIELDS.forEach((name) => {
    const message = errors[name] || '';
    const input = employeeForm.field(name);
    document.getElementById('error-' + name).textContent = message;
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  });
  const firstInvalid = FORM_FIELDS.find((name) => errors[name]);
  if (firstInvalid) employeeForm.field(firstInvalid).focus();
}

function fillEmployeeForm(employee) {
  FORM_FIELDS.forEach((name) => { employeeForm.field(name).value = employee[name]; });
  setFormMode(true, employee.name);
  showFormErrors({});
  employeeForm.form().scrollIntoView({ behavior: 'smooth', block: 'start' });
  employeeForm.field('name').focus({ preventScroll: true });
}

function resetEmployeeForm() {
  employeeForm.form().reset();
  setFormMode(false);
  showFormErrors({});
}

function setFormMode(isEditing, name) {
  document.getElementById('form-title').textContent = isEditing ? 'Edit ' + name : 'Add employee';
  document.getElementById('form-submit').textContent = isEditing ? 'Save changes' : 'Add employee';
  document.getElementById('form-cancel').hidden = !isEditing;
}
