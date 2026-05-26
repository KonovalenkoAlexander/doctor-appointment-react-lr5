// api.js — Централізований модуль для роботи з бекендом
// Містить хелпери для REST та GraphQL запитів

const BASE_URL = 'http://localhost:4000';

// ─── REST хелпери ─────────────────────────────────────────────────────────────

async function restRequest(method, path, data) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (data) opts.body = JSON.stringify(data);

  const res = await fetch(`${BASE_URL}${path}`, opts);
  const json = await res.json();

  if (!res.ok) {
    // Кидаємо помилку з повідомленням з бекенду
    throw new Error(json.error || json.message || 'Помилка запиту');
  }
  return json;
}

export const rest = {
  get:   (path)        => restRequest('GET',   path),
  post:  (path, data)  => restRequest('POST',  path, data),
  put:   (path, data)  => restRequest('PUT',   path, data),
  patch: (path, data)  => restRequest('PATCH', path, data),
  del:   (path)        => restRequest('DELETE', path),
};

// ─── GraphQL хелпер ───────────────────────────────────────────────────────────
// Надсилає будь-який GraphQL запит або мутацію на /graphql

export async function gql(query, variables = {}) {
  const res = await fetch(`${BASE_URL}/graphql`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ query, variables }),
  });

  const json = await res.json();

  if (json.errors && json.errors.length > 0) {
    throw new Error(json.errors[0].message);
  }

  return json.data;
}

// ─── GraphQL запити (queries) ─────────────────────────────────────────────────

// Отримати список доступних лікарів
export const DOCTORS_QUERY = `
  query GetDoctors($available: Boolean) {
    doctors(available: $available) {
      id
      name
      specialty
      available
    }
  }
`;

// Отримати записи на прийом (з фільтром по doctor_id)
export const APPOINTMENTS_QUERY = `
  query GetAppointments($doctor_id: ID, $status: String) {
    appointments(doctor_id: $doctor_id, status: $status) {
      id
      patient_name
      date
      time
      status
      doctor {
        id
        name
        specialty
      }
    }
  }
`;

// ─── GraphQL мутації ──────────────────────────────────────────────────────────

// Створити запис на прийом через GraphQL
export const CREATE_APPOINTMENT_MUTATION = `
  mutation CreateAppointment(
    $patient_name: String!
    $doctor_id:   ID!
    $date:        String!
    $time:        String!
  ) {
    createAppointment(
      patient_name: $patient_name
      doctor_id:    $doctor_id
      date:         $date
      time:         $time
    ) {
      id
      patient_name
      date
      time
      status
      doctor {
        name
        specialty
      }
    }
  }
`;

// Оновити статус запису через GraphQL
export const UPDATE_STATUS_MUTATION = `
  mutation UpdateStatus($id: ID!, $status: String!) {
    updateAppointmentStatus(id: $id, status: $status) {
      id
      status
    }
  }
`;

// Видалити запис через GraphQL
export const DELETE_APPOINTMENT_MUTATION = `
  mutation DeleteAppointment($id: ID!) {
    deleteAppointment(id: $id)
  }
`;
