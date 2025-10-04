    const ventasCtx = document.getElementById('ventasChart').getContext('2d');
    new Chart(ventasCtx, {
      type: 'line',
      data: {
        labels: ['Enero','Febrero','Marzo','Abril','Mayo','Junio'],
        datasets: [{
          label: 'Ventas (Q)',
          data: [1200, 1500, 1800, 2000, 1700, 2100],
          borderColor: '#4e73df',
          backgroundColor: 'rgba(78, 115, 223, 0.2)',
          tension: 0.4
        }]
      },
      options: { responsive: true, plugins: { legend: { display: false } } }
    });

    const pieCtx = document.getElementById('pieChart').getContext('2d');
    new Chart(pieCtx, {
      type: 'doughnut',
      data: {
        labels: ['Servicios', 'Productos'],
        datasets: [{
          data: [65, 35],
          backgroundColor: ['#1cc88a','#36b9cc']
        }]
      },
      options: { responsive: true }
    });
