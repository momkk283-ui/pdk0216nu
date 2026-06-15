// 데이터 저장소 (LocalStorage 사용)
let diaryData = JSON.parse(localStorage.getItem('diaryData')) || {};
let memoData = JSON.parse(localStorage.getItem('memoData')) || {};
let currentYear = new Date().getFullYear();
let currentMonth = new Date().getMonth() + 1;
let currentEditDate = null;
let currentMemoDate = null;
let selectedColor = '#FFE5E5';
let stickers = [];

// 데이터 저장
function saveData() {
    localStorage.setItem('diaryData', JSON.stringify(diaryData));
    localStorage.setItem('memoData', JSON.stringify(memoData));
}

// 화면 전환
function showScreen(screenName) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(`${screenName}-screen`).classList.add('active');
    
    if (screenName === 'home') {
        renderHomeScreen();
    } else if (screenName === 'calendar') {
        renderCalendar();
    } else if (screenName === 'list') {
        renderList();
    } else if (screenName === 'memo-list') {
        renderMemoList();
    }
}

// 홈 화면 렌더링
function renderHomeScreen() {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const sunday = new Date(today);
    sunday.setDate(today.getDate() - dayOfWeek);
    
    const month = today.getMonth() + 1;
    const weekNumber = Math.ceil((today.getDate() + new Date(today.getFullYear(), today.getMonth(), 1).getDay()) / 7);
    
    document.getElementById('week-info').textContent = `${month}월 ${weekNumber}째 주 출석 현황`;
    
    const stampGrid = document.getElementById('stamp-grid');
    stampGrid.innerHTML = '';
    
    const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
    
    for (let i = 0; i < 7; i++) {
        const day = new Date(sunday);
        day.setDate(sunday.getDate() + i);
        const dateStr = formatDate(day);
        
        const dayDiv = document.createElement('div');
        dayDiv.className = 'stamp-day';
        
        const hasDiary = diaryData[dateStr];
        const mark = hasDiary ? '✓' : '○';
        const color = hasDiary ? '#9B7EBD' : '#E0E0E0';
        
        dayDiv.innerHTML = `
            <div class="stamp-weekday">${weekdays[i]}</div>
            <div class="stamp-mark" style="color: ${color}">${mark}</div>
            <div class="stamp-date">${day.getDate()}일</div>
        `;
        
        stampGrid.appendChild(dayDiv);
    }
    
    document.getElementById('total-diaries').textContent = Object.keys(diaryData).length;
}

// 날짜 포맷 (YYYY-MM-DD)
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// 달력 렌더링
function renderCalendar() {
    document.getElementById('month-title').textContent = `${currentYear}년 ${currentMonth}월`;
    
    const container = document.getElementById('calendar-container');
    container.innerHTML = '';
    
    // 요일 헤더
    const header = document.createElement('div');
    header.className = 'calendar-header';
    const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
    weekdays.forEach((day, i) => {
        const cell = document.createElement('div');
        cell.className = 'calendar-weekday';
        if (i === 0 || i === 6) cell.classList.add(i === 0 ? 'sunday' : 'saturday');
        cell.textContent = day;
        header.appendChild(cell);
    });
    container.appendChild(header);
    
    // 날짜 그리드
    const grid = document.createElement('div');
    grid.className = 'calendar-grid';
    
    const firstDay = new Date(currentYear, currentMonth - 1, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
    
    // 빈 셀
    for (let i = 0; i < firstDay; i++) {
        const cell = document.createElement('div');
        cell.className = 'calendar-cell empty';
        grid.appendChild(cell);
    }
    
    // 날짜 셀
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const cell = document.createElement('div');
        cell.className = 'calendar-cell';
        
        const memo = memoData[dateStr];
        const diary = diaryData[dateStr];
        
        if (memo) {
            cell.style.background = memo.color;
        }
        
        cell.innerHTML = `
            <div class="cell-header">
                <span class="cell-day">${day}</span>
                <span class="pin-btn" onclick="openMemoModal('${dateStr}')">${memo ? '📌' : '📍'}</span>
            </div>
            <div class="cell-content" onclick="openDiary('${dateStr}')">
                ${memo ? `
                    <div class="memo-preview">
                        <div class="memo-icon">${memo.icon}</div>
                        <div class="memo-text">${memo.text.substring(0, 15)}${memo.text.length > 15 ? '...' : ''}</div>
                    </div>
                ` : diary ? `
                    <div class="diary-preview">
                        ${diary.title ? `<div class="diary-title">${diary.title.substring(0, 10)}${diary.title.length > 10 ? '...' : ''}</div>` : ''}
                        <div class="diary-weather">${diary.weather}</div>
                    </div>
                ` : '<div class="empty-day">+</div>'}
            </div>
        `;
        
        grid.appendChild(cell);
    }
    
    container.appendChild(grid);
}

// 이전 달
function prevMonth() {
    if (currentMonth === 1) {
        currentMonth = 12;
        currentYear--;
    } else {
        currentMonth--;
    }
    renderCalendar();
}

// 다음 달
function nextMonth() {
    if (currentMonth === 12) {
        currentMonth = 1;
        currentYear++;
    } else {
        currentMonth++;
    }
    renderCalendar();
}

// 오늘 일기 쓰기
function writeToday() {
    const today = new Date();
    const dateStr = formatDate(today);
    currentEditDate = dateStr;
    
    document.getElementById('diary-date').value = dateStr;
    document.getElementById('diary-title').value = '';
    document.getElementById('diary-content').value = '';
    document.querySelectorAll('input[name="weather"]')[0].checked = true;
    
    stickers = [];
    renderStickers();
    
    if (diaryData[dateStr]) {
        const entry = diaryData[dateStr];
        document.getElementById('diary-title').value = entry.title || '';
        document.getElementById('diary-content').value = entry.content || '';
        
        const weatherInputs = document.querySelectorAll('input[name="weather"]');
        weatherInputs.forEach(input => {
            if (input.value === entry.weather) {
                input.checked = true;
            }
        });
        
        stickers = entry.stickers || [];
        renderStickers();
    }
    
    showScreen('write');
}

// 일기 열기
function openDiary(dateStr) {
    if (diaryData[dateStr]) {
        currentEditDate = dateStr;
        viewDetail(dateStr);
    } else {
        currentEditDate = dateStr;
        document.getElementById('diary-date').value = dateStr;
        document.getElementById('diary-title').value = '';
        document.getElementById('diary-content').value = '';
        document.querySelectorAll('input[name="weather"]')[0].checked = true;
        stickers = [];
        renderStickers();
        showScreen('write');
    }
}

// 일기 저장
function saveDiary() {
    const date = document.getElementById('diary-date').value;
    const title = document.getElementById('diary-title').value.trim();
    const content = document.getElementById('diary-content').value.trim();
    const weather = document.querySelector('input[name="weather"]:checked').value;
    
    if (!date || !content) {
        alert('날짜와 일기 내용을 입력해주세요!');
        return;
    }
    
    diaryData[date] = {
        title: title,
        weather: weather,
        content: content,
        stickers: stickers
    };
    
    saveData();
    alert('일기가 저장되었습니다! 💾');
    showScreen('calendar');
}

// 일기 상세보기
function viewDetail(dateStr) {
    const entry = diaryData[dateStr];
    currentEditDate = dateStr;
    
    if (entry.title) {
        document.getElementById('detail-title').textContent = `📝 ${entry.title}`;
    } else {
        document.getElementById('detail-title').textContent = '📝 일기';
    }
    
    document.getElementById('detail-date').textContent = `${entry.weather}  ${dateStr}`;
    document.getElementById('detail-content').textContent = entry.content;
    
    const canvas = document.getElementById('detail-sticker-canvas');
    canvas.innerHTML = '';
    
    (entry.stickers || []).forEach(sticker => {
        const div = document.createElement('div');
        div.className = 'sticker-item';
        div.style.left = sticker.x + 'px';
        div.style.top = sticker.y + 'px';
        div.style.fontSize = sticker.size + 'px';
        div.textContent = sticker.emoji;
        canvas.appendChild(div);
    });
    
    showScreen('detail');
}

// 일기 수정
function editDiary() {
    const entry = diaryData[currentEditDate];
    
    document.getElementById('diary-date').value = currentEditDate;
    document.getElementById('diary-title').value = entry.title || '';
    document.getElementById('diary-content').value = entry.content || '';
    
    const weatherInputs = document.querySelectorAll('input[name="weather"]');
    weatherInputs.forEach(input => {
        if (input.value === entry.weather) {
            input.checked = true;
        }
    });
    
    stickers = entry.stickers || [];
    renderStickers();
    
    showScreen('write');
}

// 일기 삭제
function deleteDiary() {
    if (confirm('정말 이 일기를 삭제하시겠습니까?')) {
        delete diaryData[currentEditDate];
        saveData();
        alert('일기가 삭제되었습니다.');
        showScreen('calendar');
    }
}

// 일기 목록 렌더링
function renderList() {
    const container = document.getElementById('list-container');
    container.innerHTML = '';
    
    const dates = Object.keys(diaryData).sort().reverse();
    
    if (dates.length === 0) {
        container.innerHTML = '<div class="empty-list">아직 작성된 일기가 없습니다.</div>';
        return;
    }
    
    dates.forEach(date => {
        const entry = diaryData[date];
        const div = document.createElement('div');
        div.className = 'list-item';
        div.onclick = () => viewDetail(date);
        
        div.innerHTML = `
            ${entry.title ? `<div class="list-item-title">📝 ${entry.title}</div>` : ''}
            <div class="list-item-info">${entry.weather}  ${date}</div>
            <div class="list-item-preview">${entry.content.substring(0, 50)}${entry.content.length > 50 ? '...' : ''}</div>
        `;
        
        container.appendChild(div);
    });
}

// 스티커 패널 열기
function openStickerPanel() {
    const modal = document.getElementById('sticker-modal');
    modal.classList.add('active');
    
    const categories = {
        '😊 감정': ['😊', '😂', '🥰', '😍', '🤗', '😎', '🥳', '😭', '😢', '🥺', '😡', '😤', '🤔', '😴', '🤤', '😱'],
        '🎯 활동': ['📚', '✏️', '🎮', '🎵', '🎨', '⚽', '🏃', '💻', '📱', '✈️', '🚗', '🏠', '🛏️', '🎬', '📷', '🎤'],
        '🍕 음식': ['☕', '🍕', '🍔', '🍰', '🍜', '🍱', '🍺', '🥤', '🍎', '🍇', '🍫', '🍪', '🥗', '🍣', '🍩', '🧁'],
        '🌈 자연': ['☀️', '⛅', '☁️', '🌧️', '⛈️', '❄️', '🌈', '⭐', '🌙', '🌸', '🌺', '🌻', '🌹', '🍀', '🌴', '🌊'],
        '🐶 동물': ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔'],
        '✨ 기타': ['💕', '💖', '💝', '✨', '⭐', '🌟', '💫', '🔥', '💧', '💤', '💭', '🎈', '🎁', '🏆', '🎯', '💯']
    };
    
    const container = document.getElementById('sticker-categories');
    container.innerHTML = '';
    
    Object.entries(categories).forEach(([category, emojis]) => {
        const div = document.createElement('div');
        div.className = 'sticker-category';
        
        const title = document.createElement('div');
        title.className = 'category-title';
        title.textContent = category;
        div.appendChild(title);
        
        const grid = document.createElement('div');
        grid.className = 'sticker-grid';
        
        emojis.forEach(emoji => {
            const btn = document.createElement('button');
            btn.className = 'sticker-btn';
            btn.textContent = emoji;
            btn.onclick = () => addSticker(emoji);
            grid.appendChild(btn);
        });
        
        div.appendChild(grid);
        container.appendChild(div);
    });
}

// 스티커 패널 닫기
function closeStickerPanel() {
    document.getElementById('sticker-modal').classList.remove('active');
}

// 스티커 추가
function addSticker(emoji) {
    stickers.push({
        emoji: emoji,
        x: Math.random() * 300,
        y: Math.random() * 300,
        size: 40
    });
    renderStickers();
}

// 스티커 렌더링
function renderStickers() {
    const canvas = document.getElementById('sticker-canvas');
    canvas.innerHTML = '';
    
    stickers.forEach((sticker, index) => {
        const div = document.createElement('div');
        div.className = 'sticker-item';
        div.style.left = sticker.x + 'px';
        div.style.top = sticker.y + 'px';
        div.style.fontSize = sticker.size + 'px';
        div.textContent = sticker.emoji;
        div.draggable = true;
        
        div.ondragstart = (e) => {
            e.dataTransfer.setData('index', index);
        };
        
        canvas.appendChild(div);
    });
    
    canvas.ondragover = (e) => e.preventDefault();
    canvas.ondrop = (e) => {
        e.preventDefault();
        const index = e.dataTransfer.getData('index');
        const rect = canvas.getBoundingClientRect();
        stickers[index].x = e.clientX - rect.left;
        stickers[index].y = e.clientY - rect.top;
        renderStickers();
    };
}

// 스티커 전체 지우기
function clearStickers() {
    if (confirm('모든 스티커를 삭제하시겠습니까?')) {
        stickers = [];
        renderStickers();
    }
}

// 메모 모달 열기
function openMemoModal(dateStr) {
    event.stopPropagation();
    currentMemoDate = dateStr;
    
    const modal = document.getElementById('memo-modal');
    modal.classList.add('active');
    
    const memo = memoData[dateStr];
    
    if (memo) {
        document.getElementById('memo-text').value = memo.text;
        
        document.querySelectorAll('input[name="memo-icon"]').forEach(input => {
            input.checked = input.value === memo.icon;
        });
        
        selectedColor = memo.color;
        document.querySelectorAll('.color-btn').forEach(btn => {
            btn.classList.toggle('selected', btn.dataset.color === selectedColor);
        });
        
        document.getElementById('delete-memo-btn').style.display = 'inline-block';
    } else {
        document.getElementById('memo-text').value = '';
        document.querySelectorAll('input[name="memo-icon"]')[0].checked = true;
        selectedColor = '#FFE5E5';
        document.querySelectorAll('.color-btn').forEach(btn => {
            btn.classList.toggle('selected', btn.dataset.color === selectedColor);
        });
        document.getElementById('delete-memo-btn').style.display = 'none';
    }
    
    // 색상 버튼 이벤트
    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.onclick = () => {
            selectedColor = btn.dataset.color;
            document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
        };
    });
}

// 메모 모달 닫기
function closeMemoModal() {
    document.getElementById('memo-modal').classList.remove('active');
}

// 메모 저장
function saveMemo() {
    const text = document.getElementById('memo-text').value.trim();
    const icon = document.querySelector('input[name="memo-icon"]:checked').value;
    
    if (!text) {
        alert('메모 내용을 입력해주세요!');
        return;
    }
    
    memoData[currentMemoDate] = {
        icon: icon,
        text: text,
        color: selectedColor
    };
    
    saveData();
    alert('메모가 저장되었습니다! 📝');
    closeMemoModal();
    renderCalendar();
}

// 메모 삭제
function deleteMemo() {
    if (confirm('이 메모를 삭제하시겠습니까?')) {
        delete memoData[currentMemoDate];
        saveData();
        alert('메모가 삭제되었습니다.');
        closeMemoModal();
        renderCalendar();
    }
}

// 메모 목록 렌더링
function renderMemoList() {
    const container = document.getElementById('memo-list-container');
    container.innerHTML = '';
    
    const dates = Object.keys(memoData).sort();
    
    if (dates.length === 0) {
        container.innerHTML = '<div class="empty-list">아직 작성된 메모가 없습니다.<br><br>달력에서 📌 버튼을 눌러 메모를 추가하세요!</div>';
        return;
    }
    
    dates.forEach(date => {
        const memo = memoData[date];
        const div = document.createElement('div');
        div.className = 'list-item';
        div.style.background = memo.color;
        div.onclick = () => openMemoModal(date);
        
        div.innerHTML = `
            <div class="list-item-title">${memo.icon}  ${date}</div>
            <div class="list-item-preview">${memo.text.substring(0, 50)}${memo.text.length > 50 ? '...' : ''}</div>
        `;
        
        container.appendChild(div);
    });
}

// SNS 공유 (이미지 다운로드)
function exportDiary() {
    alert('📤 SNS 공유 기능\n\n웹 버전에서는 화면 캡처 도구를 사용하거나\n브라우저의 "인쇄 → PDF 저장" 기능을 이용해주세요!\n\n더 고급 기능을 원하시면 html2canvas 라이브러리를 추가해주세요.');
}

// 초기 로드
document.addEventListener('DOMContentLoaded', () => {
    renderHomeScreen();
});
