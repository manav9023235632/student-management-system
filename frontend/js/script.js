let editId = null;

function addStudent() {
  const name = document.getElementById('name');
  const email = document.getElementById('email');
  const course = document.getElementById('course');

  if (!name.value || !email.value || !course.value) {
    alert('All fields are required');
    return;
  }

  const data = {
    name: name.value,
    email: email.value,
    course: course.value
  };

  if (editId === null) {
    fetch('http://localhost:3000/add-student', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(() => loadStudents());
  } else {
    fetch(`http://localhost:3000/update-student/${editId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(() => {
      editId = null;
      loadStudents();
    });
  }

  name.value = '';
  email.value = '';
  course.value = '';
}

function loadStudents() {
  fetch('http://localhost:3000/students')
    .then(res => res.json())
    .then(data => {
      const list = document.getElementById('list');
      list.innerHTML = '';

      data.forEach(s => {
        list.innerHTML += `
          <tr>
            <td>${s.name}</td>
            <td>${s.email}</td>
            <td>${s.course}</td>
            <td>
              <button class="btn btn-sm btn-warning" onclick="editStudent(${s.id})">Edit</button>
              <button class="btn btn-sm btn-danger" onclick="deleteStudent(${s.id})">Delete</button>
            </td>
          </tr>
        `;
      });
    });
}

function editStudent(id) {
  fetch('http://localhost:3000/students')
    .then(res => res.json())
    .then(data => {
      const s = data.find(stu => stu.id === id);

      document.getElementById('name').value = s.name;
      document.getElementById('email').value = s.email;
      document.getElementById('course').value = s.course;

      editId = id;
    });
}

function deleteStudent(id) {
  if (!confirm('Are you sure?')) return;

  fetch(`http://localhost:3000/delete-student/${id}`, {
    method: 'DELETE'
  }).then(() => loadStudents());
}

loadStudents();
