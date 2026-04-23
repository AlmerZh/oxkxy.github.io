const OBJECTS = [
    'Арбат', 'Больничный', 'ВЦ Тимирязев центр_ТЭ', 'Гагаринский', 'Monodom Lake',
    'Авиатика', 'Викторенко', 'Волоколамка', 'Датский квартал', 'Золоторожский',
    'Лайнер, д. 2', 'Лайнер, д. 20а', 'Малые Вешки', 'Михалковский', 'Мытищи',
    'Мытищи 1', 'Мытищи 2', 'Октябрьское поле (Берзарина)', 'Петровский парк', 'Реутов',
    'Символ', 'Студия 12', 'Фили Град (Береговой)', 'Ярославка', 'Красногвардейский',
    'Мач поинт', 'Москино', 'Немчиновка', 'Одинцово', 'Отпуск', 'Офис',
    'Парк легенд (Автозаводская)', 'Резиденция 1', 'Резиденция 2', 'Резиденция 3',
    'Резиденция 4', 'Резиденция 5', 'Резиденция 6', 'Резиденция 7', 'Резиденция 7+',
    'Семеновский', 'Сколково_Гимназия', 'Сколково_Гиперкуб', 'Сколково_Кварталы',
    'Сколково_Мильфей', 'Сколково_Общежитие', 'Сколково_Усадьба', 'Сокол'
];

let currentUser = {
    firstName: '',
    lastName: ''
};

function init() {
    loadUserData();
    setupEventListeners();
}

function loadUserData() {
    const savedUser = localStorage.getItem('max_user');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    }
}

function saveUserData() {
    localStorage.setItem('max_user', JSON.stringify(currentUser));
}

function setupEventListeners() {
    document.getElementById('register-btn').addEventListener('click', handleRegister);
    document.getElementById('add-entry-btn').addEventListener('click', showEntryScreen);
    document.getElementById('cancel-btn').addEventListener('click', showMainScreen);
    document.getElementById('save-btn').addEventListener('click', handleSave);
    document.getElementById('object-select').addEventListener('change', validateForm);
}

function handleRegister() {
    const firstName = document.getElementById('first-name').value.trim();
    const lastName = document.getElementById('last-name').value.trim();

    if (!firstName || !lastName) {
        alert('Пожалуйста, заполните имя и фамилию');
        return;
    }

    currentUser.firstName = firstName;
    currentUser.lastName = lastName;
    saveUserData();

    showMainScreen();
}

function showMainScreen() {
    document.getElementById('registration-screen').classList.add('hidden');
    document.getElementById('entry-screen').classList.add('hidden');
    document.getElementById('main-screen').classList.remove('hidden');
}

function showEntryScreen() {
    const today = new Date();
    const formattedDate = today.toLocaleDateString('ru-RU');

    document.getElementById('current-date').value = formattedDate;

    const select = document.getElementById('object-select');
    select.innerHTML = '<option value="">Выберите объект</option>';
    OBJECTS.forEach(obj => {
        const option = document.createElement('option');
        option.value = obj;
        option.textContent = obj;
        select.appendChild(option);
    });

    document.getElementById('main-screen').classList.add('hidden');
    document.getElementById('entry-screen').classList.remove('hidden');

    validateForm();
}

function validateForm() {
    const objectSelect = document.getElementById('object-select');
    const saveBtn = document.getElementById('save-btn');
    const isValid = objectSelect.value !== '';

    saveBtn.disabled = !isValid;
}

function handleSave() {
    const date = document.getElementById('current-date').value;
    const object = document.getElementById('object-select').value;
    const fullName = `${currentUser.firstName} ${currentUser.lastName}`;

    const record = {
        date: date,
        user: fullName,
        object: object
    };

    if (window.MAXBridge) {
        window.MAXBridge.sendToBot({
            action: 'save_record',
            data: record
        });
    }

    showMainScreen();

    if (window.MAXBridge) {
        window.MAXBridge.sendToBot({
            action: 'show_message',
            data: {
                text: `Запись сохранена:\nДата: ${date}\nПользователь: ${fullName}\nОбъект: ${object}`
            }
        });
    }
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.add('hidden');
    });
    document.getElementById(screenId).classList.remove('hidden');
}

document.addEventListener('DOMContentLoaded', init);

if (window.MAXBridge) {
    window.MAXBridge.onStart((params) => {
        loadUserData();
        if (currentUser.firstName && currentUser.lastName) {
            showMainScreen();
        } else {
            showScreen('registration-screen');
        }
    });
} else {
    document.addEventListener('DOMContentLoaded', () => {
        if (currentUser.firstName && currentUser.lastName) {
            showMainScreen();
        } else {
            showScreen('registration-screen');
        }
    });
}