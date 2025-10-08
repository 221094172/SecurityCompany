import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAnAELCOR-iuUxDHTzDIsvH_908H3Ty8_M",
  authDomain: "stronghold-tech-security.firebaseapp.com",
  projectId: "stronghold-tech-security",
  storageBucket: "stronghold-tech-security.firebasestorage.app",
  messagingSenderId: "219762173879",
  appId: "1:219762173879:web:de888e2ad9cf111c296a32",
  measurementId: "G-914DQTT1VX"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let currentEditId = null;
let currentEditType = null;

function logToConsole(message, type = 'info') {
  const codeOutput = document.getElementById('code-output');
  const timestamp = new Date().toLocaleTimeString();
  const logEntry = document.createElement('div');
  logEntry.className = `log-entry ${type}`;
  logEntry.innerHTML = `<span class="timestamp">[${timestamp}]</span>${message}`;
  codeOutput.appendChild(logEntry);
  codeOutput.scrollTop = codeOutput.scrollHeight;
}

function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

function setupNavigation() {
  const navButtons = document.querySelectorAll('.nav-btn, .mobile-nav-btn');
  const sections = document.querySelectorAll('.section');
  const mobileNav = document.querySelector('.mobile-nav');
  const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');

  mobileMenuToggle.addEventListener('click', () => {
    mobileNav.classList.toggle('active');
  });

  navButtons.forEach(button => {
    button.addEventListener('click', () => {
      const sectionId = button.getAttribute('data-section');

      sections.forEach(section => section.classList.remove('active'));
      navButtons.forEach(btn => btn.classList.remove('active'));

      document.getElementById(sectionId).classList.add('active');
      document.querySelectorAll(`[data-section="${sectionId}"]`).forEach(btn => {
        btn.classList.add('active');
      });

      mobileNav.classList.remove('active');

      logToConsole(`Navigated to ${sectionId} section`, 'system');
    });
  });
}

async function loadEmployees() {
  try {
    logToConsole('Fetching employees from Firestore...', 'info');
    const querySnapshot = await getDocs(collection(db, 'employees'));
    const tbody = document.getElementById('employees-table-body');

    if (querySnapshot.empty) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No employees found. Add one to get started.</td></tr>';
      logToConsole('No employees found in database', 'info');
    } else {
      tbody.innerHTML = '';
      querySnapshot.forEach((doc) => {
        const employee = doc.data();
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>${employee.name}</td>
          <td>${employee.department}</td>
          <td>${employee.position}</td>
          <td>${employee.contact}</td>
          <td>${employee.schedule}</td>
          <td>
            <div class="action-buttons">
              <button class="btn btn-edit" onclick="editEmployee('${doc.id}')">Edit</button>
              <button class="btn btn-delete" onclick="deleteEmployee('${doc.id}')">Delete</button>
            </div>
          </td>
        `;
        tbody.appendChild(row);
      });
      logToConsole(`Loaded ${querySnapshot.size} employees successfully`, 'success');
    }

    updateDashboard();
  } catch (error) {
    logToConsole(`Error loading employees: ${error.message}`, 'error');
    console.error(error);
  }
}

window.editEmployee = async function(id) {
  try {
    logToConsole(`Editing employee with ID: ${id}`, 'info');
    const querySnapshot = await getDocs(collection(db, 'employees'));
    const employeeDoc = querySnapshot.docs.find(doc => doc.id === id);

    if (employeeDoc) {
      const employee = employeeDoc.data();

      const formCard = document.getElementById('employee-form-card');
      formCard.style.display = 'block';
      document.getElementById('show-employee-form').textContent = 'Hide Form';

      document.getElementById('employee-id').value = id;
      document.getElementById('employee-name').value = employee.name;
      document.getElementById('employee-department').value = employee.department;
      document.getElementById('employee-position').value = employee.position;
      document.getElementById('employee-contact').value = employee.contact;
      document.getElementById('employee-schedule').value = employee.schedule;

      document.querySelector('#employee-form .btn-primary').textContent = 'Update Employee';
      document.getElementById('cancel-employee-edit').style.display = 'inline-block';

      currentEditId = id;
      currentEditType = 'employee';

      logToConsole('Employee data loaded into form', 'success');
    }
  } catch (error) {
    logToConsole(`Error editing employee: ${error.message}`, 'error');
  }
};

window.deleteEmployee = async function(id) {
  if (confirm('Are you sure you want to delete this employee?')) {
    try {
      logToConsole(`Deleting employee with ID: ${id}`, 'info');
      await deleteDoc(doc(db, 'employees', id));
      logToConsole('Employee deleted successfully', 'success');
      showToast('Employee deleted successfully', 'success');
      loadEmployees();
    } catch (error) {
      logToConsole(`Error deleting employee: ${error.message}`, 'error');
      showToast('Error deleting employee', 'error');
    }
  }
};

async function loadDepartments() {
  try {
    logToConsole('Fetching departments from Firestore...', 'info');
    const querySnapshot = await getDocs(collection(db, 'departments'));
    const tbody = document.getElementById('departments-table-body');

    if (querySnapshot.empty) {
      tbody.innerHTML = '<tr><td colspan="3" class="empty-state">No departments found. Add one to get started.</td></tr>';
      logToConsole('No departments found in database', 'info');
    } else {
      tbody.innerHTML = '';
      querySnapshot.forEach((doc) => {
        const dept = doc.data();
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>${dept.name}</td>
          <td>${dept.description}</td>
          <td>
            <div class="action-buttons">
              <button class="btn btn-edit" onclick="editDepartment('${doc.id}')">Edit</button>
              <button class="btn btn-delete" onclick="deleteDepartment('${doc.id}')">Delete</button>
            </div>
          </td>
        `;
        tbody.appendChild(row);
      });
      logToConsole(`Loaded ${querySnapshot.size} departments successfully`, 'success');
    }

    updateDashboard();
  } catch (error) {
    logToConsole(`Error loading departments: ${error.message}`, 'error');
    console.error(error);
  }
}

window.editDepartment = async function(id) {
  try {
    logToConsole(`Editing department with ID: ${id}`, 'info');
    const querySnapshot = await getDocs(collection(db, 'departments'));
    const deptDoc = querySnapshot.docs.find(doc => doc.id === id);

    if (deptDoc) {
      const dept = deptDoc.data();

      const formCard = document.getElementById('department-form-card');
      formCard.style.display = 'block';
      document.getElementById('show-department-form').textContent = 'Hide Form';

      document.getElementById('department-id').value = id;
      document.getElementById('department-name').value = dept.name;
      document.getElementById('department-description').value = dept.description;

      document.querySelector('#department-form .btn-primary').textContent = 'Update Department';
      document.getElementById('cancel-department-edit').style.display = 'inline-block';

      currentEditId = id;
      currentEditType = 'department';

      logToConsole('Department data loaded into form', 'success');
    }
  } catch (error) {
    logToConsole(`Error editing department: ${error.message}`, 'error');
  }
};

window.deleteDepartment = async function(id) {
  if (confirm('Are you sure you want to delete this department?')) {
    try {
      logToConsole(`Deleting department with ID: ${id}`, 'info');
      await deleteDoc(doc(db, 'departments', id));
      logToConsole('Department deleted successfully', 'success');
      showToast('Department deleted successfully', 'success');
      loadDepartments();
    } catch (error) {
      logToConsole(`Error deleting department: ${error.message}`, 'error');
      showToast('Error deleting department', 'error');
    }
  }
};

async function loadServices() {
  try {
    logToConsole('Fetching services from Firestore...', 'info');
    const querySnapshot = await getDocs(collection(db, 'services'));
    const tbody = document.getElementById('services-table-body');

    if (querySnapshot.empty) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No services found. Add one to get started.</td></tr>';
      logToConsole('No services found in database', 'info');
    } else {
      tbody.innerHTML = '';
      querySnapshot.forEach((doc) => {
        const service = doc.data();
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>${service.client_name}</td>
          <td>${service.service_type}</td>
          <td>${service.date}</td>
          <td><span class="status-badge status-${service.status}">${service.status}</span></td>
          <td>
            <div class="action-buttons">
              <button class="btn btn-edit" onclick="editService('${doc.id}')">Edit</button>
              <button class="btn btn-delete" onclick="deleteService('${doc.id}')">Delete</button>
            </div>
          </td>
        `;
        tbody.appendChild(row);
      });
      logToConsole(`Loaded ${querySnapshot.size} services successfully`, 'success');
    }

    updateDashboard();
  } catch (error) {
    logToConsole(`Error loading services: ${error.message}`, 'error');
    console.error(error);
  }
}

window.editService = async function(id) {
  try {
    logToConsole(`Editing service with ID: ${id}`, 'info');
    const querySnapshot = await getDocs(collection(db, 'services'));
    const serviceDoc = querySnapshot.docs.find(doc => doc.id === id);

    if (serviceDoc) {
      const service = serviceDoc.data();

      const formCard = document.getElementById('service-form-card');
      formCard.style.display = 'block';
      document.getElementById('show-service-form').textContent = 'Hide Form';

      document.getElementById('service-id').value = id;
      document.getElementById('service-client').value = service.client_name;
      document.getElementById('service-type').value = service.service_type;
      document.getElementById('service-date').value = service.date;
      document.getElementById('service-status').value = service.status;

      document.querySelector('#service-form .btn-primary').textContent = 'Update Service';
      document.getElementById('cancel-service-edit').style.display = 'inline-block';

      currentEditId = id;
      currentEditType = 'service';

      logToConsole('Service data loaded into form', 'success');
    }
  } catch (error) {
    logToConsole(`Error editing service: ${error.message}`, 'error');
  }
};

window.deleteService = async function(id) {
  if (confirm('Are you sure you want to delete this service?')) {
    try {
      logToConsole(`Deleting service with ID: ${id}`, 'info');
      await deleteDoc(doc(db, 'services', id));
      logToConsole('Service deleted successfully', 'success');
      showToast('Service deleted successfully', 'success');
      loadServices();
    } catch (error) {
      logToConsole(`Error deleting service: ${error.message}`, 'error');
      showToast('Error deleting service', 'error');
    }
  }
};

async function loadOrders() {
  try {
    logToConsole('Fetching purchase orders from Firestore...', 'info');
    const querySnapshot = await getDocs(collection(db, 'purchase_orders'));
    const tbody = document.getElementById('orders-table-body');

    if (querySnapshot.empty) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No purchase orders found. Add one to get started.</td></tr>';
      logToConsole('No purchase orders found in database', 'info');
    } else {
      tbody.innerHTML = '';
      querySnapshot.forEach((doc) => {
        const order = doc.data();
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>${order.item_name}</td>
          <td>${order.supplier}</td>
          <td>$${parseFloat(order.amount).toFixed(2)}</td>
          <td>${order.date}</td>
          <td>
            <div class="action-buttons">
              <button class="btn btn-edit" onclick="editOrder('${doc.id}')">Edit</button>
              <button class="btn btn-delete" onclick="deleteOrder('${doc.id}')">Delete</button>
            </div>
          </td>
        `;
        tbody.appendChild(row);
      });
      logToConsole(`Loaded ${querySnapshot.size} purchase orders successfully`, 'success');
    }

    updateDashboard();
  } catch (error) {
    logToConsole(`Error loading purchase orders: ${error.message}`, 'error');
    console.error(error);
  }
}

window.editOrder = async function(id) {
  try {
    logToConsole(`Editing purchase order with ID: ${id}`, 'info');
    const querySnapshot = await getDocs(collection(db, 'purchase_orders'));
    const orderDoc = querySnapshot.docs.find(doc => doc.id === id);

    if (orderDoc) {
      const order = orderDoc.data();

      const formCard = document.getElementById('order-form-card');
      formCard.style.display = 'block';
      document.getElementById('show-order-form').textContent = 'Hide Form';

      document.getElementById('order-id').value = id;
      document.getElementById('order-item').value = order.item_name;
      document.getElementById('order-supplier').value = order.supplier;
      document.getElementById('order-amount').value = order.amount;
      document.getElementById('order-date').value = order.date;

      document.querySelector('#order-form .btn-primary').textContent = 'Update Order';
      document.getElementById('cancel-order-edit').style.display = 'inline-block';

      currentEditId = id;
      currentEditType = 'order';

      logToConsole('Purchase order data loaded into form', 'success');
    }
  } catch (error) {
    logToConsole(`Error editing purchase order: ${error.message}`, 'error');
  }
};

window.deleteOrder = async function(id) {
  if (confirm('Are you sure you want to delete this purchase order?')) {
    try {
      logToConsole(`Deleting purchase order with ID: ${id}`, 'info');
      await deleteDoc(doc(db, 'purchase_orders', id));
      logToConsole('Purchase order deleted successfully', 'success');
      showToast('Purchase order deleted successfully', 'success');
      loadOrders();
    } catch (error) {
      logToConsole(`Error deleting purchase order: ${error.message}`, 'error');
      showToast('Error deleting purchase order', 'error');
    }
  }
};

async function updateDashboard() {
  try {
    const employeesSnapshot = await getDocs(collection(db, 'employees'));
    const departmentsSnapshot = await getDocs(collection(db, 'departments'));
    const servicesSnapshot = await getDocs(collection(db, 'services'));
    const ordersSnapshot = await getDocs(collection(db, 'purchase_orders'));

    document.getElementById('total-employees').textContent = employeesSnapshot.size;
    document.getElementById('total-departments').textContent = departmentsSnapshot.size;
    document.getElementById('total-services').textContent = servicesSnapshot.size;
    document.getElementById('total-orders').textContent = ordersSnapshot.size;

    logToConsole('Dashboard statistics updated', 'system');
  } catch (error) {
    logToConsole(`Error updating dashboard: ${error.message}`, 'error');
  }
}

function setupForms() {
  const employeeForm = document.getElementById('employee-form');
  employeeForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const employeeData = {
      name: document.getElementById('employee-name').value,
      department: document.getElementById('employee-department').value,
      position: document.getElementById('employee-position').value,
      contact: document.getElementById('employee-contact').value,
      schedule: document.getElementById('employee-schedule').value
    };

    try {
      const editId = document.getElementById('employee-id').value;

      if (editId) {
        logToConsole(`Updating employee: ${employeeData.name}`, 'info');
        await updateDoc(doc(db, 'employees', editId), employeeData);
        logToConsole(`Employee updated: ${JSON.stringify(employeeData)}`, 'success');
        showToast('Employee updated successfully', 'success');
      } else {
        logToConsole(`Adding new employee: ${employeeData.name}`, 'info');
        const docRef = await addDoc(collection(db, 'employees'), employeeData);
        logToConsole(`Employee added with ID: ${docRef.id} | Data: ${JSON.stringify(employeeData)}`, 'success');
        showToast('Employee added successfully', 'success');
      }

      employeeForm.reset();
      document.getElementById('employee-id').value = '';
      document.querySelector('#employee-form .btn-primary').textContent = 'Add Employee';
      document.getElementById('cancel-employee-edit').style.display = 'none';
      loadEmployees();
    } catch (error) {
      logToConsole(`Error saving employee: ${error.message}`, 'error');
      showToast('Error saving employee', 'error');
    }
  });

  document.getElementById('cancel-employee-edit').addEventListener('click', () => {
    employeeForm.reset();
    document.getElementById('employee-id').value = '';
    document.querySelector('#employee-form .btn-primary').textContent = 'Add Employee';
    document.getElementById('cancel-employee-edit').style.display = 'none';
    logToConsole('Employee edit cancelled', 'system');
  });

  const departmentForm = document.getElementById('department-form');
  departmentForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const departmentData = {
      name: document.getElementById('department-name').value,
      description: document.getElementById('department-description').value
    };

    try {
      const editId = document.getElementById('department-id').value;

      if (editId) {
        logToConsole(`Updating department: ${departmentData.name}`, 'info');
        await updateDoc(doc(db, 'departments', editId), departmentData);
        logToConsole(`Department updated: ${JSON.stringify(departmentData)}`, 'success');
        showToast('Department updated successfully', 'success');
      } else {
        logToConsole(`Adding new department: ${departmentData.name}`, 'info');
        const docRef = await addDoc(collection(db, 'departments'), departmentData);
        logToConsole(`Department added with ID: ${docRef.id} | Data: ${JSON.stringify(departmentData)}`, 'success');
        showToast('Department added successfully', 'success');
      }

      departmentForm.reset();
      document.getElementById('department-id').value = '';
      document.querySelector('#department-form .btn-primary').textContent = 'Add Department';
      document.getElementById('cancel-department-edit').style.display = 'none';
      loadDepartments();
    } catch (error) {
      logToConsole(`Error saving department: ${error.message}`, 'error');
      showToast('Error saving department', 'error');
    }
  });

  document.getElementById('cancel-department-edit').addEventListener('click', () => {
    departmentForm.reset();
    document.getElementById('department-id').value = '';
    document.querySelector('#department-form .btn-primary').textContent = 'Add Department';
    document.getElementById('cancel-department-edit').style.display = 'none';
    logToConsole('Department edit cancelled', 'system');
  });

  const serviceForm = document.getElementById('service-form');
  serviceForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const serviceData = {
      client_name: document.getElementById('service-client').value,
      service_type: document.getElementById('service-type').value,
      date: document.getElementById('service-date').value,
      status: document.getElementById('service-status').value
    };

    try {
      const editId = document.getElementById('service-id').value;

      if (editId) {
        logToConsole(`Updating service for client: ${serviceData.client_name}`, 'info');
        await updateDoc(doc(db, 'services', editId), serviceData);
        logToConsole(`Service updated: ${JSON.stringify(serviceData)}`, 'success');
        showToast('Service updated successfully', 'success');
      } else {
        logToConsole(`Adding new service for client: ${serviceData.client_name}`, 'info');
        const docRef = await addDoc(collection(db, 'services'), serviceData);
        logToConsole(`Service added with ID: ${docRef.id} | Data: ${JSON.stringify(serviceData)}`, 'success');
        showToast('Service added successfully', 'success');
      }

      serviceForm.reset();
      document.getElementById('service-id').value = '';
      document.querySelector('#service-form .btn-primary').textContent = 'Add Service';
      document.getElementById('cancel-service-edit').style.display = 'none';
      loadServices();
    } catch (error) {
      logToConsole(`Error saving service: ${error.message}`, 'error');
      showToast('Error saving service', 'error');
    }
  });

  document.getElementById('cancel-service-edit').addEventListener('click', () => {
    serviceForm.reset();
    document.getElementById('service-id').value = '';
    document.querySelector('#service-form .btn-primary').textContent = 'Add Service';
    document.getElementById('cancel-service-edit').style.display = 'none';
    logToConsole('Service edit cancelled', 'system');
  });

  const orderForm = document.getElementById('order-form');
  orderForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const orderData = {
      item_name: document.getElementById('order-item').value,
      supplier: document.getElementById('order-supplier').value,
      amount: document.getElementById('order-amount').value,
      date: document.getElementById('order-date').value
    };

    try {
      const editId = document.getElementById('order-id').value;

      if (editId) {
        logToConsole(`Updating purchase order: ${orderData.item_name}`, 'info');
        await updateDoc(doc(db, 'purchase_orders', editId), orderData);
        logToConsole(`Purchase order updated: ${JSON.stringify(orderData)}`, 'success');
        showToast('Purchase order updated successfully', 'success');
      } else {
        logToConsole(`Adding new purchase order: ${orderData.item_name}`, 'info');
        const docRef = await addDoc(collection(db, 'purchase_orders'), orderData);
        logToConsole(`Purchase order added with ID: ${docRef.id} | Data: ${JSON.stringify(orderData)}`, 'success');
        showToast('Purchase order added successfully', 'success');
      }

      orderForm.reset();
      document.getElementById('order-id').value = '';
      document.querySelector('#order-form .btn-primary').textContent = 'Add Purchase Order';
      document.getElementById('cancel-order-edit').style.display = 'none';
      loadOrders();
    } catch (error) {
      logToConsole(`Error saving purchase order: ${error.message}`, 'error');
      showToast('Error saving purchase order', 'error');
    }
  });

  document.getElementById('cancel-order-edit').addEventListener('click', () => {
    orderForm.reset();
    document.getElementById('order-id').value = '';
    document.querySelector('#order-form .btn-primary').textContent = 'Add Purchase Order';
    document.getElementById('cancel-order-edit').style.display = 'none';
    logToConsole('Purchase order edit cancelled', 'system');
  });
}

function setupFormToggles() {
  document.getElementById('show-employee-form').addEventListener('click', () => {
    const formCard = document.getElementById('employee-form-card');
    if (formCard.style.display === 'none') {
      formCard.style.display = 'block';
      document.getElementById('show-employee-form').textContent = 'Hide Form';
    } else {
      formCard.style.display = 'none';
      document.getElementById('show-employee-form').textContent = 'Add Employee';
      document.getElementById('employee-form').reset();
      document.getElementById('employee-id').value = '';
      document.querySelector('#employee-form .btn-primary').textContent = 'Add Employee';
      document.getElementById('cancel-employee-edit').style.display = 'none';
    }
  });

  document.getElementById('show-department-form').addEventListener('click', () => {
    const formCard = document.getElementById('department-form-card');
    if (formCard.style.display === 'none') {
      formCard.style.display = 'block';
      document.getElementById('show-department-form').textContent = 'Hide Form';
    } else {
      formCard.style.display = 'none';
      document.getElementById('show-department-form').textContent = 'Add Department';
      document.getElementById('department-form').reset();
      document.getElementById('department-id').value = '';
      document.querySelector('#department-form .btn-primary').textContent = 'Add Department';
      document.getElementById('cancel-department-edit').style.display = 'none';
    }
  });

  document.getElementById('show-service-form').addEventListener('click', () => {
    const formCard = document.getElementById('service-form-card');
    if (formCard.style.display === 'none') {
      formCard.style.display = 'block';
      document.getElementById('show-service-form').textContent = 'Hide Form';
    } else {
      formCard.style.display = 'none';
      document.getElementById('show-service-form').textContent = 'Add Service';
      document.getElementById('service-form').reset();
      document.getElementById('service-id').value = '';
      document.querySelector('#service-form .btn-primary').textContent = 'Add Service';
      document.getElementById('cancel-service-edit').style.display = 'none';
    }
  });

  document.getElementById('show-order-form').addEventListener('click', () => {
    const formCard = document.getElementById('order-form-card');
    if (formCard.style.display === 'none') {
      formCard.style.display = 'block';
      document.getElementById('show-order-form').textContent = 'Hide Form';
    } else {
      formCard.style.display = 'none';
      document.getElementById('show-order-form').textContent = 'Add Purchase Order';
      document.getElementById('order-form').reset();
      document.getElementById('order-id').value = '';
      document.querySelector('#order-form .btn-primary').textContent = 'Add Purchase Order';
      document.getElementById('cancel-order-edit').style.display = 'none';
    }
  });
}

function setupSearch() {
  document.getElementById('employee-search').addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('#employees-table-body tr');

    rows.forEach(row => {
      if (row.querySelector('.empty-state')) return;
      const text = row.textContent.toLowerCase();
      row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
  });

  document.getElementById('department-search').addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('#departments-table-body tr');

    rows.forEach(row => {
      if (row.querySelector('.empty-state')) return;
      const text = row.textContent.toLowerCase();
      row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
  });

  document.getElementById('service-search').addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('#services-table-body tr');

    rows.forEach(row => {
      if (row.querySelector('.empty-state')) return;
      const text = row.textContent.toLowerCase();
      row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
  });

  document.getElementById('order-search').addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('#orders-table-body tr');

    rows.forEach(row => {
      if (row.querySelector('.empty-state')) return;
      const text = row.textContent.toLowerCase();
      row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
  });
}

document.getElementById('clear-logs').addEventListener('click', () => {
  const codeOutput = document.getElementById('code-output');
  codeOutput.innerHTML = '<div class="log-entry system">Logs cleared. Waiting for database operations...</div>';
  logToConsole('System logs cleared by user', 'system');
});

logToConsole('Application initialized successfully', 'success');
logToConsole('Firebase connected and ready', 'success');
logToConsole('Waiting for user actions...', 'system');

setupNavigation();
setupForms();
setupFormToggles();
setupSearch();
loadEmployees();
loadDepartments();
loadServices();
loadOrders();
updateDashboard();
