document.addEventListener('DOMContentLoaded', () => {
    const qrForm = document.getElementById('qr-form');
    const qrUrlInput = document.getElementById('qr-url');
    const qrNameInput = document.getElementById('qr-name');
    const qrListContainer = document.getElementById('qr-list');
    
    const editModal = document.getElementById('edit-modal');
    const editForm = document.getElementById('edit-form');
    const editIdInput = document.getElementById('edit-id');
    const editUrlInput = document.getElementById('edit-url');
    const editNameInput = document.getElementById('edit-name');
    const closeBtn = document.querySelector('.close-btn');

    // LocalStorage'dan verileri al
    let savedQRs = JSON.parse(localStorage.getItem('myQRCodes')) || [];

    // Başlangıçta listeyi oluştur
    renderQRList();

    // Yeni QR Ekleme
    qrForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const url = qrUrlInput.value.trim();
        const name = qrNameInput.value.trim();
        
        if (!url || !name) return;

        const newQR = {
            id: Date.now().toString(),
            url: url,
            name: name,
            createdAt: new Date().toLocaleDateString()
        };

        savedQRs.unshift(newQR); // En başa ekle
        saveToLocalStorage();
        renderQRList();

        // Formu temizle
        qrForm.reset();
    });

    // Listeyi Ekrana Çizme
    function renderQRList() {
        qrListContainer.innerHTML = '';

        if (savedQRs.length === 0) {
            qrListContainer.innerHTML = '<div class="empty-state">Henüz hiç QR kod oluşturmadınız.</div>';
            return;
        }

        savedQRs.forEach(qrData => {
            const qrItem = document.createElement('div');
            qrItem.className = 'qr-item';

            // İçeriği oluştur
            qrItem.innerHTML = `
                <div class="qr-image" id="qrcode-${qrData.id}"></div>
                <div class="qr-info">
                    <h3>${escapeHTML(qrData.name)}</h3>
                    <p>${escapeHTML(qrData.url)}</p>
                </div>
                <div class="qr-actions">
                    <button class="btn-action btn-edit" onclick="openEditModal('${qrData.id}')" title="Düzenle">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button class="btn-action btn-download" onclick="downloadQR('${qrData.id}', '${escapeHTML(qrData.name)}')" title="İndir">
                        <i class="fa-solid fa-download"></i>
                    </button>
                    <button class="btn-action btn-delete" onclick="deleteQR('${qrData.id}')" title="Sil">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            `;

            qrListContainer.appendChild(qrItem);

            // qrcode.js ile QR kodu oluştur
            new QRCode(document.getElementById(`qrcode-${qrData.id}`), {
                text: qrData.url,
                width: 160,
                height: 160,
                colorDark : "#000000",
                colorLight : "#ffffff",
                correctLevel : QRCode.CorrectLevel.H
            });
        });
    }

    // LocalStorage'a Kaydet
    function saveToLocalStorage() {
        localStorage.setItem('myQRCodes', JSON.stringify(savedQRs));
    }

    // Silme İşlemi (Global scope'a taşıyalım)
    window.deleteQR = function(id) {
        if (confirm("Bu QR kodu silmek istediğinize emin misiniz?")) {
            savedQRs = savedQRs.filter(qr => qr.id !== id);
            saveToLocalStorage();
            renderQRList();
        }
    };

    // Düzenleme Modalını Açma
    window.openEditModal = function(id) {
        const qrToEdit = savedQRs.find(qr => qr.id === id);
        if (qrToEdit) {
            editIdInput.value = qrToEdit.id;
            editUrlInput.value = qrToEdit.url;
            editNameInput.value = qrToEdit.name;
            editModal.classList.add('active');
        }
    };

    // Modal Kapatma İşlemleri
    closeBtn.addEventListener('click', () => {
        editModal.classList.remove('active');
    });

    window.addEventListener('click', (e) => {
        if (e.target === editModal) {
            editModal.classList.remove('active');
        }
    });

    // Güncelleme İşlemi
    editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const id = editIdInput.value;
        const newUrl = editUrlInput.value.trim();
        const newName = editNameInput.value.trim();
        
        if (!newUrl || !newName) return;

        const qrIndex = savedQRs.findIndex(qr => qr.id === id);
        if (qrIndex !== -1) {
            savedQRs[qrIndex].url = newUrl;
            savedQRs[qrIndex].name = newName;
            saveToLocalStorage();
            renderQRList();
            editModal.classList.remove('active');
        }
    });

    // İndirme İşlemi
    window.downloadQR = function(id, name) {
        const qrContainer = document.getElementById(`qrcode-${id}`);
        // qrcode.js canvas ve img elementi oluşturur. Biz img'yi bulmalıyız.
        const img = qrContainer.querySelector('img');
        
        if (img && img.src) {
            const link = document.createElement('a');
            link.href = img.src;
            link.download = `QR_${name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } else {
            // Eğer img henüz oluşturulmadıysa (bazı tarayıcılarda canvas kullanır)
            const canvas = qrContainer.querySelector('canvas');
            if (canvas) {
                const link = document.createElement('a');
                link.href = canvas.toDataURL("image/png");
                link.download = `QR_${name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            } else {
                alert("QR Kod indirilemedi. Lütfen tekrar deneyin.");
            }
        }
    };

    // Basit bir XSS koruması (Kullanıcı girdilerini ekrana basarken HTML etiketlerini kaçırmak için)
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag])
        );
    }
});
