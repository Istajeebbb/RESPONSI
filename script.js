let dataMahasiswa = [];
let deleteIndex = null;
let currentSection = 'sectionDataMahasiswa';

$(document).ready(function() {
    loadData();
    updateStats();
    displayData();
    
    $('#btnToggle').on('click', function() {
        $('#sidebar').toggleClass('collapsed');
        $('#sidebar').toggleClass('show');
        $('#mainContent').toggleClass('expanded');
    });
    
    $('.sidebar-menu li').on('click', function() {
        const index = $(this).index();
        $('.sidebar-menu li').removeClass('active');
        $(this).addClass('active');
        $('.content-section').removeClass('active');
        
        if (index === 0) {
            $('#sectionDataMahasiswa').addClass('active');
            currentSection = 'sectionDataMahasiswa';
        } else if (index === 1) {
            $('#sectionPengaturan').addClass('active');
            currentSection = 'sectionPengaturan';
            updatePengaturanPage();
        }
        
        if ($(window).width() < 992) {
            $('#sidebar').removeClass('show');
        }
    });
    

    $('#formMahasiswa').on('submit', function(e) {
        e.preventDefault();
        
        const nim = $('#nim').val();
        const nama = $('#nama').val();
        const jurusan = $('#jurusan').val();
        const ipk = parseFloat($('#ipk').val());
        const editIndex = $('#editIndex').val();
        
        const mahasiswa = {
            nim: nim,
            nama: nama,
            jurusan: jurusan,
            ipk: ipk,
            status: ipk >= 3.0 ? 'Aktif' : 'Cuti'
        };
        
        if (editIndex === '') {
            dataMahasiswa.push(mahasiswa);
        } else {
            dataMahasiswa[editIndex] = mahasiswa;
            $('#editIndex').val('');
            $('#btnSubmit').html('<i class="fas fa-save"></i> Simpan Data');
        }
        
        saveData();
        updateStats();
        displayData();
        resetForm();
    });
    

    $('#btnReset').on('click', function() {
        resetForm();
    });
    
    $('#searchInput').on('keyup', function() {
        const searchTerm = $(this).val().toLowerCase();
        
        $('#tableMahasiswa tr').each(function() {
            const text = $(this).text().toLowerCase();
            if (text.indexOf(searchTerm) === -1) {
                $(this).hide();
            } else {
                $(this).show();
            }
        });
    });
    
    $('#confirmDelete').on('click', function() {
        if (deleteIndex !== null) {
            dataMahasiswa.splice(deleteIndex, 1);
            saveData();
            updateStats();
            displayData();
            deleteIndex = null;
            
            const modalElement = document.getElementById('deleteModal');
            const modal = bootstrap.Modal.getInstance(modalElement);
            modal.hide();
        }
    });
});

function loadData() {
    const savedData = localStorage.getItem('dataMahasiswa');
    if (savedData) {
        dataMahasiswa = JSON.parse(savedData);
    } else {
        dataMahasiswa = [
            { nim: '2201010001', nama: 'Ahmad Fauzi', jurusan: 'Teknik Informatika', ipk: 3.75, status: 'Aktif' },
            { nim: '2201010002', nama: 'Siti Nurhaliza', jurusan: 'Sistem Informasi', ipk: 3.50, status: 'Aktif' },
            { nim: '2201010003', nama: 'Budi Santoso', jurusan: 'Teknik Elektro', ipk: 3.20, status: 'Aktif' }
        ];
        saveData();
    }
}

function saveData() {
    localStorage.setItem('dataMahasiswa', JSON.stringify(dataMahasiswa));
}

function displayData() {
    const tbody = document.getElementById('tableMahasiswa');
    
    if (dataMahasiswa.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Belum ada data</td></tr>';
        return;
    }
    
    let html = '';
    dataMahasiswa.forEach((mhs, index) => {
        const statusClass = mhs.status === 'Aktif' ? 'badge-aktif' : 'badge-cuti';
        
        html += `
            <tr>
                <td>${index + 1}</td>
                <td>${mhs.nim}</td>
                <td>${mhs.nama}</td>
                <td>${mhs.jurusan}</td>
                <td>${mhs.ipk.toFixed(2)}</td>
                <td><span class="badge-status ${statusClass}">${mhs.status}</span></td>
                <td>
                    <button class="btn-edit" onclick="editData(${index})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-delete" onclick="confirmDelete(${index})">
                        <i class="fas fa-trash"></i> Hapus
                    </button>
                </td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}


function updateStats() {
    const total = dataMahasiswa.length;
    const aktif = dataMahasiswa.filter(mhs => mhs.status === 'Aktif').length;
    const totalIPK = dataMahasiswa.reduce((sum, mhs) => sum + mhs.ipk, 0);
    const rataIPK = total > 0 ? (totalIPK / total).toFixed(2) : '0.00';
    
    document.getElementById('totalMahasiswa').textContent = total;
    document.getElementById('mahasiswaAktif').textContent = aktif;
    document.getElementById('rataIPK').textContent = rataIPK;
}


function updatePengaturanPage() {
    document.getElementById('infoTotalData').textContent = dataMahasiswa.length + ' record';
}


function clearAllData() {
    if (confirm('Apakah Anda yakin ingin menghapus SEMUA data? Tindakan ini tidak dapat dibatalkan!')) {
        dataMahasiswa = [];
        saveData();
        updateStats();
        displayData();
        updatePengaturanPage();
        alert('Semua data berhasil dihapus!');
    }
}


function exportData() {
    if (dataMahasiswa.length === 0) {
        alert('Tidak ada data untuk diekspor!');
        return;
    }
    
    const dataStr = JSON.stringify(dataMahasiswa, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'data-mahasiswa.json';
    link.click();
    URL.revokeObjectURL(url);
}


function importData() {
    const fileInput = document.getElementById('importFile');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('Pilih file JSON terlebih dahulu!');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedData = JSON.parse(e.target.result);
            
            if (!Array.isArray(importedData)) {
                alert('Format JSON tidak valid!');
                return;
            }
            
            dataMahasiswa = importedData;
            saveData();
            updateStats();
            displayData();
            updatePengaturanPage();
            alert('Data berhasil diimpor!');
            fileInput.value = '';
        } catch (error) {
            alert('Error: File JSON tidak valid!');
        }
    };
    reader.readAsText(file);
}

// Edit data
function editData(index) {
    const mhs = dataMahasiswa[index];
    
    document.getElementById('nim').value = mhs.nim;
    document.getElementById('nama').value = mhs.nama;
    document.getElementById('jurusan').value = mhs.jurusan;
    document.getElementById('ipk').value = mhs.ipk;
    document.getElementById('editIndex').value = index;
    
    $('#btnSubmit').html('<i class="fas fa-save"></i> Update Data');
    
    $('.sidebar-menu li').removeClass('active');
    $('.sidebar-menu li').eq(0).addClass('active');
    $('.content-section').removeClass('active');
    $('#sectionDataMahasiswa').addClass('active');
    

    $('html, body').animate({
        scrollTop: $('#formMahasiswa').offset().top - 100
    }, 500);
}

function confirmDelete(index) {
    deleteIndex = index;
    const mhs = dataMahasiswa[index];
    
    document.getElementById('deleteNama').textContent = mhs.nama;
    
    const modalElement = document.getElementById('deleteModal');
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
}

function resetForm() {
    document.getElementById('formMahasiswa').reset();
    document.getElementById('editIndex').value = '';
    $('#btnSubmit').html('<i class="fas fa-save"></i> Simpan Data');
}
