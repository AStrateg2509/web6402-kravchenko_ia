class Registration {
  constructor(fields) {
    this.name = fields.get('name').trim();
    this.email = fields.get('email').trim();
    this.meeting = fields.get('meeting');
    this.accepted = fields.has('accepted');
  }

  printSummary() {
    console.table({
      'Имя': this.name,
      'Почта': this.email,
      'Встреча': this.meeting,
      'Правила приняты': this.accepted
    });
  }
}

const form = document.querySelector('.registration');
const statusMessage = form.querySelector('[role="status"]');
const button = form.querySelector('button');

const fields = Array.from(form.querySelectorAll('input, select'));
form.noValidate = true;

const meetingSelect = form.elements.meeting;
function refreshMeetingChoices() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const today = `${now.getFullYear()}-${month}-${day}`;
  for (const option of Array.from(meetingSelect.options)) {
    if (option.value && option.value < today) option.remove();
  }
  if (meetingSelect.options.length === 1) {
    meetingSelect.options[0].textContent = 'Пока нет встреч для записи';
  }
}

refreshMeetingChoices();
meetingSelect.addEventListener('focus', refreshMeetingChoices);

function fieldError(field) {
  switch (field.name) {
    case 'name':
      return field.value.trim() ? '' : 'Введите имя участника.';
    case 'email':
      if (field.validity.valueMissing) return 'Введите электронную почту.';
      return field.validity.typeMismatch ? 'Введите адрес в формате name@example.org.' : '';
    case 'meeting':
      if (field.options.length === 1) return 'Запись откроется, когда появятся новые встречи.';
      return field.value ? '' : 'Выберите встречу из списка.';
    case 'accepted':
      return field.checked ? '' : 'Для записи подтвердите согласие с правилами.';
  }
}

function validateField(field) {
  const error = fieldError(field);
  const hint = document.getElementById(field.getAttribute('aria-describedby'));
  hint.textContent = error;
  if (error) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
  return !error;
}

for (const field of fields) {
  const eventType = field.matches('select, [type="checkbox"]') ? 'change' : 'input';
  field.addEventListener(eventType, () => {
    statusMessage.textContent = '';
    validateField(field);
  });
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled) return;
  refreshMeetingChoices();
  const invalid = fields.filter(field => !validateField(field));
  if (invalid.length) {
    statusMessage.textContent = '';
    invalid[0].focus();
    return;
  }
  const registration = new Registration(new FormData(form));
  registration.printSummary();
  button.disabled = true;
  statusMessage.textContent = 'Отправляем заявку…';
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registration)
    });
    if (!response.ok) throw new Error('Ошибка HTTP ' + response.status);
    const result = await response.json();
    if (typeof result.message !== 'string' || !result.message.trim()) {
      throw new Error('Нет подтверждения заявки.');
    }
    form.reset();
    fields.forEach(field => {
      field.removeAttribute('aria-invalid');
      document.getElementById(field.getAttribute('aria-describedby')).textContent = '';
    });
    statusMessage.textContent = result.message;
  } catch {
    statusMessage.textContent = 'Не удалось отправить заявку. Проверьте соединение и повторите.';
  } finally {
    button.disabled = false;
  }
});
