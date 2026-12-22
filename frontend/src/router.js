import { Dashboard } from './components/dashboard.js';

class IncomeExpenses {
    constructor() {
        const root = document.querySelector('.income-expenses');
        const tabs = [...root.querySelectorAll('[data-period]')];
        tabs.forEach(tab => tab.addEventListener('click', () => {
            tabs.forEach(item => {
                const selected = item === tab;
                item.classList.toggle('active', selected);
                item.classList.toggle('btn-secondary', selected);
                item.classList.toggle('btn-outline-secondary', !selected);
                item.setAttribute('aria-pressed', String(selected));
            });
        }));
        root.querySelectorAll('[data-date-trigger]').forEach(button => {
            const input = document.getElementById(button.dataset.dateTrigger);
            button.addEventListener('click', () => {
                if (typeof input.showPicker === 'function') input.showPicker();
                else input.click();
            });
            input.addEventListener('change', () => {
                button.textContent = input.value ? new Date(`${input.value}T00:00:00`).toLocaleDateString('ru-RU') : 'Дата';
            });
        });
        const deleteModal = bootstrap.Modal.getOrCreateInstance(root.querySelector('#deleteTransactionModal'));
        let pendingDelete = null;
        root.querySelector('.transaction-table tbody').addEventListener('click', event => {
            const button = event.target.closest('.delete-action');
            if (!button) return;
            pendingDelete = button.closest('tr');
            deleteModal.show();
        });
        root.querySelector('.confirm-delete').addEventListener('click', () => {
            pendingDelete?.remove();
            pendingDelete = null;
            deleteModal.hide();
        });
    }
}

class IncomeCategories {
    constructor() {
        const root = document.querySelector('.income-categories');
        const kind = root.dataset.categoryKind || 'income';
        const storageKey = `${kind}Categories`;
        const routeBase = kind === 'expense' ? '/expense-categories' : '/income-categories';
        const label = kind === 'expense' ? 'расход' : 'доход';
        const storedCategories = JSON.parse(localStorage.getItem(storageKey) || 'null');
        if (storedCategories) {
            const grid = root.querySelector('.income-category-grid');
            grid.querySelectorAll('.income-category-card:not(.add-category)').forEach(card => card.remove());
            storedCategories.forEach(name => {
                const card = document.createElement('article');
                card.className = 'income-category-card';
                const heading = document.createElement('h2');
                heading.textContent = name;
                const actions = document.createElement('div');
                actions.className = 'income-category-actions';
                actions.innerHTML = '<button class="btn btn-primary edit-category" type="button">Редактировать</button><button class="btn btn-danger delete-category" type="button" data-bs-toggle="modal" data-bs-target="#deleteIncomeCategoryModal">Удалить</button>';
                card.append(heading, actions);
                grid.querySelector('.add-category').before(card);
            });
        }
        const deleteDialog = root.querySelector('#deleteIncomeCategoryModal');
        let pendingCard = null;
        root.querySelector('.income-category-grid').addEventListener('click', event => {
            const removeButton = event.target.closest('.delete-category');
            if (removeButton) {
                pendingCard = removeButton.closest('.income-category-card');
                root.querySelector('#deleteIncomeCategoryTitle, #deleteExpenseCategoryTitle').textContent = `Вы действительно хотите удалить категорию «${pendingCard.querySelector('h2').textContent}»? Связанные ${label}ы останутся без категории.`;
                removeButton.dataset.bsToggle = 'modal';
                removeButton.dataset.bsTarget = '#deleteIncomeCategoryModal';
                bootstrap.Modal.getOrCreateInstance(deleteDialog).show();
                return;
            }
            const editButton = event.target.closest('.edit-category');
            if (editButton) {
                const card = editButton.closest('.income-category-card');
                window.location.href = `${routeBase}/create?name=${encodeURIComponent(card.querySelector('h2').textContent)}`;
            }
        });
        root.querySelector('.confirm-category-delete').addEventListener('click', () => {
            pendingCard?.remove();
            const remaining = [...root.querySelectorAll('.income-category-card:not(.add-category) h2')].map(heading => heading.textContent);
            localStorage.setItem(storageKey, JSON.stringify(remaining));
            pendingCard = null;
            bootstrap.Modal.getOrCreateInstance(deleteDialog).hide();
        });
    }
}

class ExpenseCategories extends IncomeCategories {
    constructor() {
        super();
    }
}

export class Router {
    constructor() {

        this.contentPageElement = document.getElementById('content');

        this.initEvents();

        this.routes = [

            {
                route: '/',
                title: 'Дашборд',
                filePathTemplate: '/src/templates/dashboard.html',
                useLayout: '/src/templates/layout.html',
                load: () => {
                    new Dashboard();
                }
            },
            {
                route: '/404',
                title: 'Страница не найдена',
                filePathTemplate: '/src/templates/404.html',
                useLayout: false
            },
            {
                route: '/login',
                title: 'Вход — Lumincoin Finance',
                filePathTemplate: '/src/templates/login.html',
                useLayout: false,
                load: () => {
                    const form = document.querySelector('.login-form');
                    const password = form.querySelector('[name="password"]');
                    const toggle = form.querySelector('.password-toggle');
                    toggle.addEventListener('click', () => {
                        const show = password.type === 'password';
                        password.type = show ? 'text' : 'password';
                        toggle.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
                        toggle.innerHTML = `<i class="bi ${show ? 'bi-eye-slash' : 'bi-eye'}" aria-hidden="true"></i>`;
                    });
                    form.addEventListener('submit', event => {
                        event.preventDefault();
                        document.querySelector('.login-message').textContent = 'Вход будет доступен после подключения авторизации.';
                    });
                }
            },
            {
                route: '/register',
                title: 'Регистрация — Lumincoin Finance',
                filePathTemplate: '/src/templates/register.html',
                useLayout: false,
                load: () => {
                    const form = document.querySelector('.register-form');
                    form.addEventListener('submit', event => {
                        event.preventDefault();
                        const password = form.elements.password.value;
                        const confirmation = form.elements.passwordConfirm.value;
                        const message = document.querySelector('.login-message');
                        if (password !== confirmation) {
                            form.elements.passwordConfirm.setCustomValidity('Пароли не совпадают');
                            form.reportValidity();
                            form.elements.passwordConfirm.addEventListener('input', () => form.elements.passwordConfirm.setCustomValidity(''), { once: true });
                            return;
                        }
                        message.textContent = 'Регистрация будет доступна после подключения авторизации.';
                    });
                }
            },
            {
                route: '/income-expenses',
                title: 'Доходы и расходы',
                filePathTemplate: '/src/templates/income-expenses.html',
                useLayout: '/src/templates/layout.html',
                load: () => new IncomeExpenses()
            },
            {
                route: '/transaction/create',
                title: 'Создание дохода/расхода',
                filePathTemplate: '/src/templates/transaction-create.html',
                useLayout: '/src/templates/layout.html',
                load: () => {
                    const form = document.querySelector('.transaction-create-form');
                    const params = new URLSearchParams(window.location.search);
                    const type = params.get('type') || 'income';
                    form.elements.type.value = type;
                    const typeInput = form.elements.type;
                    const categorySelect = form.elements.category;
                    const fillCategories = () => {
                        const expense = typeInput.value === 'expense';
                        const categories = JSON.parse(localStorage.getItem(expense ? 'expenseCategories' : 'incomeCategories') || (expense ? '["Еда","Жильё","Здоровье","Кафе"]' : '["Депозиты","Зарплата","Сбережения","Инвестиции"]'));
                        categorySelect.replaceChildren(new Option('Категория...', ''), ...categories.map(name => new Option(name, name)));
                    };
                    fillCategories();
                    typeInput.addEventListener('change', fillCategories);
                    const edit = params.has('edit');
                    if (edit) {
                        document.querySelector('.transaction-create h1').textContent = 'Редактирование дохода/расхода';
                        form.querySelector('[type="submit"]').textContent = 'Сохранить';
                    }
                    form.addEventListener('submit', event => {
                        event.preventDefault();
                        const transaction = Object.fromEntries(new FormData(form));
                        const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
                        if (edit) transactions[Number(params.get('index') || 0)] = transaction;
                        else transactions.push(transaction);
                        localStorage.setItem('transactions', JSON.stringify(transactions));
                        window.location.href = '/income-expenses';
                    });
                }
            },
            {
                route: '/income-categories',
                title: 'Доходы',
                filePathTemplate: '/src/templates/income-categories.html',
                useLayout: '/src/templates/layout.html',
                load: () => new IncomeCategories()
            },
            {
                route: '/income-categories/create',
                title: 'Создание категории доходов',
                filePathTemplate: '/src/templates/income-category-create.html',
                useLayout: '/src/templates/layout.html',
                load: () => {
                    const form = document.querySelector('.income-category-create-form');
                    const nameInput = form.elements.name;
                    const params = new URLSearchParams(window.location.search);
                    const editName = params.get('name');
                    if (editName) {
                        nameInput.value = editName;
                        document.querySelector('.income-category-create h1').textContent = 'Редактирование категории доходов';
                        form.querySelector('[type="submit"]').textContent = 'Сохранить';
                    }
                    form.addEventListener('submit', event => {
                        event.preventDefault();
                        const name = nameInput.value.trim();
                        if (!name) return;
                        const categories = JSON.parse(localStorage.getItem('incomeCategories') || '["Депозиты","Зарплата","Сбережения","Инвестиции"]');
                        if (editName) {
                            const index = categories.indexOf(editName);
                            if (index >= 0) categories[index] = name;
                            else categories.push(name);
                        } else categories.push(name);
                        localStorage.setItem('incomeCategories', JSON.stringify([...new Set(categories)]));
                        window.location.href = '/income-categories';
                    });
                }
            },
            {
                route: '/expense-categories',
                title: 'Расходы',
                filePathTemplate: '/src/templates/expense-categories.html',
                useLayout: '/src/templates/layout.html',
                load: () => new IncomeCategories()
            },
            {
                route: '/expense-categories/create',
                title: 'Создание категории расходов',
                filePathTemplate: '/src/templates/expense-category-create.html',
                useLayout: '/src/templates/layout.html',
                load: () => {
                    const form = document.querySelector('.income-category-create-form');
                    const nameInput = form.elements.name;
                    const params = new URLSearchParams(window.location.search);
                    const editName = params.get('name');
                    if (editName) {
                        nameInput.value = editName;
                        document.querySelector('.income-category-create h1').textContent = 'Редактирование категории расходов';
                        form.querySelector('[type="submit"]').textContent = 'Сохранить';
                    }
                    form.addEventListener('submit', event => {
                        event.preventDefault();
                        const name = nameInput.value.trim();
                        if (!name) return;
                        const categories = JSON.parse(localStorage.getItem('expenseCategories') || '["Еда","Жильё","Здоровье","Кафе"]');
                        if (editName) {
                            const index = categories.indexOf(editName);
                            if (index >= 0) categories[index] = name;
                            else categories.push(name);
                        } else categories.push(name);
                        localStorage.setItem('expenseCategories', JSON.stringify([...new Set(categories)]));
                        window.location.href = '/expense-categories';
                    });
                }
            },


        ];
    }


    initEvents() {
        window.addEventListener('DOMContentLoaded', this.activateRoute.bind(this));
        window.addEventListener('popstate', this.activateRoute.bind(this));
    }

    updateSidebarState(urlRoute) {
        document.querySelectorAll('.sidebar-link, .categories-menu-link').forEach(link => {
            link.classList.remove('active');
            link.removeAttribute('aria-current');
        });

        const activeLink = urlRoute === '/income-expenses'
            ? document.querySelector('[data-expenses-link]')
            : urlRoute === '/'
                ? document.querySelector('[data-home-link]')
                : null;
        activeLink?.classList.add('active');
        activeLink?.setAttribute('aria-current', 'page');

        const isIncomeCategories = urlRoute === '/income-categories' || urlRoute === '/income-categories/create';
        const isExpenseCategories = urlRoute === '/expense-categories' || urlRoute === '/expense-categories/create';
        const isCategoriesRoute = isIncomeCategories || isExpenseCategories;
        const incomeLink = document.querySelector('[data-income-categories-link]');
        const expenseLink = document.querySelector('[data-expense-categories-link]');
        const toggle = document.querySelector('.categories-menu-toggle');
        const menu = document.getElementById('categoriesMenu');

        incomeLink?.classList.toggle('active', isIncomeCategories);
        expenseLink?.classList.toggle('active', isExpenseCategories);
        if (isIncomeCategories) incomeLink?.setAttribute('aria-current', 'page');
        if (isExpenseCategories) expenseLink?.setAttribute('aria-current', 'page');

        if (menu && toggle) {
            menu.classList.toggle('show', isCategoriesRoute);
            toggle.setAttribute('aria-expanded', String(isCategoriesRoute));
        }
    }

    async  activateRoute() {
        const urlRoute = window.location.pathname;
        const newRoute = this.routes.find(item => item.route === urlRoute);

        this.updateSidebarState(urlRoute);

        if (newRoute) {
            document.title = newRoute.title || 'Lumincoin Finance';
            if (newRoute.styles && newRoute.styles.length > 0) {
                newRoute.styles.forEach(style => {
                    const link = document.createElement('link');
                    link.rel = 'stylesheet';
                    link.href = '/css/' + style;
                    document.head.insertBefore(link, this.adminLteStyleElement);
                });
            }



            if (newRoute.filePathTemplate) {
                document.body.className = '';
                let contentBlock = this.contentPageElement;
                if (newRoute.useLayout) {
                    this.contentPageElement.innerHTML = await fetch(newRoute.useLayout).then(response => response.text());
                    contentBlock = document.getElementById('content-layout');
                    document.body.classList.add('sidebar-mini');
                    document.body.classList.add('layout-fixed');
                } else {
                    document.body.classList.remove('sidebar-mini');
                    document.body.classList.remove('layout-fixed');
                }
                contentBlock.innerHTML = await fetch(newRoute.filePathTemplate).then(response => response.text());
                // Layout is re-rendered on navigation, so re-apply active menu state.
                this.updateSidebarState(urlRoute);
            }


            if (newRoute.load && typeof newRoute.load === 'function') {
                newRoute.load();
            }

        } else {
            if (urlRoute === '/404') return;
            console.log('No route found');
            window.location = '/404';
        }
    }
}
