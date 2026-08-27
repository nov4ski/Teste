       let items = [];
        let currentType = 'link';
        let currentFilter = 'Todos';

        const categoryIcons = {
            'Compras': '🛒',
            'Compras dos Parcinhas': '🚬',
            'Jogos': '🎮',
            'Animes': '📺'
        };

        const form = document.getElementById('itemForm');
        const linksList = document.getElementById('linksList');
        const notesList = document.getElementById('notesList');
        const linksCount = document.getElementById('linksCount');
        const notesCount = document.getElementById('notesCount');
        const clearLinksBtn = document.getElementById('clearLinksBtn');
        const clearNotesBtn = document.getElementById('clearNotesBtn');
        const urlGroup = document.getElementById('urlGroup');
        const noteGroup = document.getElementById('noteGroup');
        const submitBtn = document.getElementById('submitBtn');
        const itemUrl = document.getElementById('itemUrl');
        const itemNote = document.getElementById('itemNote');

        // Carregar dados salvos ao iniciar
        function loadData() {
            const saved = window.storage ? null : JSON.parse(localStorage.getItem('organizadorItems') || '[]');
            if (saved && Array.isArray(saved)) {
                items = saved;
            }
        }

        // Salvar dados
        function saveData() {
            if (!window.storage) {
                localStorage.setItem('organizadorItems', JSON.stringify(items));
            }
        }

        function switchType(type) {
            currentType = type;
            const buttons = document.querySelectorAll('.type-btn');
            buttons.forEach(btn => btn.classList.remove('active'));
            event.target.classList.add('active');

            if (type === 'link') {
                urlGroup.style.display = 'block';
                noteGroup.style.display = 'none';
                itemUrl.required = true;
                itemNote.required = false;
                submitBtn.textContent = 'Adicionar Link';
            } else {
                urlGroup.style.display = 'none';
                noteGroup.style.display = 'block';
                itemUrl.required = false;
                itemNote.required = true;
                submitBtn.textContent = 'Adicionar Anotação';
            }
        }

        function filterCategory(category) {
            currentFilter = category;
            const buttons = document.querySelectorAll('.tab-btn');
            buttons.forEach(btn => btn.classList.remove('active'));
            event.target.classList.add('active');
            renderItems();
        }

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const title = document.getElementById('itemTitle').value;
            const url = document.getElementById('itemUrl').value;
            const note = document.getElementById('itemNote').value;
            const category = document.getElementById('itemCategory').value;

            const item = {
                id: Date.now(),
                type: currentType,
                title,
                url: currentType === 'link' ? url : '',
                note: currentType === 'note' ? note : '',
                category,
                addedAt: new Date().toLocaleString('pt-BR')
            };

            items.push(item);
            saveData();
            renderItems();
            form.reset();
        });

        clearLinksBtn.addEventListener('click', () => {
            if (confirm('Deseja realmente limpar todos os links?')) {
                items = items.filter(item => item.type !== 'link');
                saveData();
                renderItems();
            }
        });

        clearNotesBtn.addEventListener('click', () => {
            if (confirm('Deseja realmente limpar todas as anotações?')) {
                items = items.filter(item => item.type !== 'note');
                saveData();
                renderItems();
            }
        });

        function renderItems() {
            const filteredLinks = currentFilter === 'Todos' 
                ? items.filter(item => item.type === 'link')
                : items.filter(item => item.type === 'link' && item.category === currentFilter);

            const filteredNotes = currentFilter === 'Todos' 
                ? items.filter(item => item.type === 'note')
                : items.filter(item => item.type === 'note' && item.category === currentFilter);

            linksCount.textContent = filteredLinks.length;
            notesCount.textContent = filteredNotes.length;

            // Renderizar Links
            if (filteredLinks.length === 0) {
                linksList.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">🔗</div>
                        <p style="font-size: 18px; font-weight: 600; color: #666;">Nenhum link ${currentFilter !== 'Todos' ? 'nesta categoria' : 'ainda'}</p>
                        <p style="font-size: 14px; margin-top: 8px;">Adicione seus primeiros links!</p>
                    </div>
                `;
                clearLinksBtn.style.display = 'none';
            } else {
                linksList.innerHTML = filteredLinks.map(item => `
                    <div class="item">
                        <div class="item-header">
                            <span class="item-title">
                                ${categoryIcons[item.category]} ${item.title}
                            </span>
                        </div>
                        <a href="${item.url}" target="_blank" class="item-url">${item.url}</a>
                        <div class="item-actions">
                            <button class="btn-small btn-visit" onclick="window.open('${item.url}', '_blank')">Visitar</button>
                            <button class="btn-small btn-remove" onclick="removeItem(${item.id})">Remover</button>
                        </div>
                    </div>
                `).join('');
                clearLinksBtn.style.display = 'block';
            }

            // Renderizar Anotações
            if (filteredNotes.length === 0) {
                notesList.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">📝</div>
                        <p style="font-size: 18px; font-weight: 600; color: #666;">Nenhuma anotação ${currentFilter !== 'Todos' ? 'nesta categoria' : 'ainda'}</p>
                        <p style="font-size: 14px; margin-top: 8px;">Adicione suas primeiras anotações!</p>
                    </div>
                `;
                clearNotesBtn.style.display = 'none';
            } else {
                notesList.innerHTML = filteredNotes.map(item => `
                    <div class="item">
                        <div class="item-header">
                            <span class="item-title">
                                ${categoryIcons[item.category]} ${item.title}
                            </span>
                        </div>
                        <div class="item-note">${item.note}</div>
                        <div class="item-actions">
                            <button class="btn-small btn-remove" onclick="removeItem(${item.id})">Remover</button>
                        </div>
                    </div>
                `).join('');
                clearNotesBtn.style.display = 'block';
            }
        }

        function removeItem(id) {
            items = items.filter(item => item.id !== id);
            saveData();
            renderItems();
        }

        // Carregar dados ao iniciar
        loadData();
        renderItems();