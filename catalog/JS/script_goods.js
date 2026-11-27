const createelem = function()
{
    let args =Array.from(arguments);
    let tagname =args[0];
    let classname = args[1];
    let text = args[2];
    let html = args [3];
    const result = document.createElement(`${tagname}`);
    if(classname)
    {
        result.classList.add(`${classname}`);
    }
    if(text)
    {
        result.innerText=text;
    }
    if(html)
    {
        result.innerHTML=html;
    }
    for(let i=4;i<args.length;i++)
    {
        result.appendChild(args[i]);
    }
    return result;
}
const create_goods = function(book)
{
    const img = createelem("img","book-cover","","");
    if (book.id) img.src = "./img/books/"+book.id+".png";
    img.alt=book.title
    const result = createelem("article","book-card","","",
                        img,
                        createelem("h2","book-title",book.short_title || book.title,""),
                        createelem("p","book-author",book.author,""),
                        createelem("span","book-category",book.category,""),
                        createelem("p","book-price",`${Number(book.price).toFixed(2)}`,""),
                        createelem("button","cart-button","Add to cart",""));
    result.dataset.bookId = book.id;
    document.getElementById("main").appendChild(result);
}

// Generate the page using the same element factory as the book cards.
function create_header() {
    const nav = createelem('nav', 'site-nav', '', '');
    nav.setAttribute('aria-label', 'Main navigation');
    const icons = [
        ['Search', '5349754_explore_find_magnifier_magnifying glass_search_icon.png'],
        ['Profile', '9042880_profile_circled_icon.png'],
        ['Cart', '2638312_bag_buy_cart_e-commerce_marketing_icon.png']
    ];
    icons.forEach(([name, file]) => {
        const img = createelem('img', '', '', '');
        img.src = './img/' + file;
        img.alt = name;
        const link = createelem('a', '', '', '', img);
        link.href = name === 'Search' ? '#search' : '#';
        nav.appendChild(link);
    });
    return createelem('header', 'site-header', '', '',
        createelem('div', 'brand', 'Bookva', ''), nav);
}

function create_filters() {
    const form = createelem('form', 'filters', '', '');
    form.id = 'filters';
    form.setAttribute('aria-label', 'Book filters');
    function addField(title, id, tag, attributes, options = []) {
        const control = createelem(tag, '', '', '');
        control.id = id;
        Object.entries(attributes).forEach(([key, value]) => control.setAttribute(key, value));
        options.forEach(([value, text]) => {
            const option = createelem('option', '', text, '');
            option.value = value;
            control.appendChild(option);
        });
        const label = createelem('label', 'filter-field', title, '', control);
        label.htmlFor = id;
        form.appendChild(label);
    }
    addField('Search', 'search', 'input', {type: 'search', placeholder: 'Book title'});
    addField('Author', 'author', 'select', {}, [['', 'All authors']]);
    addField('Category', 'category', 'select', {}, [['', 'All categories']]);
    addField('Min price', 'minPrice', 'input', {type: 'number', min: '0', step: '0.01', placeholder: '0'});
    addField('Max price', 'maxPrice', 'input', {type: 'number', min: '0', step: '0.01', placeholder: 'Any'});
    addField('Sort by', 'sort', 'select', {}, [
        ['default', 'Default'], ['titleAsc', 'Title A–Z'], ['titleDesc', 'Title Z–A'],
        ['priceAsc', 'Price: low to high'], ['priceDesc', 'Price: high to low'],
        ['yearDesc', 'Newest first'], ['yearAsc', 'Oldest first']
    ]);
    const reset = createelem('button', 'reset-button', 'Reset filters', '');
    reset.type = 'reset';
    form.appendChild(reset);
    return form;
}

function create_footer() {
    return createelem('footer', 'site-footer', '', '',
        createelem('p', '', `© ${new Date().getFullYear()} Bookva`, ''),
        createelem('p', '', 'Online book catalog', ''));
}

function create_page() {
    const status = createelem('p', 'filter-status', '', '');
    status.id = 'filter-status';
    status.setAttribute('role', 'status');
    const grid = createelem('div', 'book-grid', '', '');
    grid.id = 'main';
    const main = createelem('main', 'catalog', '', '',
        createelem('h1', 'catalog-title', 'Goods', ''), create_filters(), status, grid);
    document.body.append(create_header(), main, create_footer());
}

create_page();

let allBooks = [];
const filters = document.getElementById('filters');
const field = id => document.getElementById(id);
const compareText = (a, b) => String(a ?? '').localeCompare(String(b ?? ''), 'uk', { sensitivity: 'base' });

function fillOptions(id, key) {
    const values = [...new Set(allBooks.map(book => book[key]).filter(Boolean))].sort(compareText);
    values.forEach(value => field(id).add(new Option(value, value)));
}

function applyFilters() {
    const search = field('search').value.trim().toLocaleLowerCase();
    const author = field('author').value;
    const category = field('category').value;
    const min = field('minPrice').value;
    const max = field('maxPrice').value;
    const main = field('main');
    main.replaceChildren();
    if (!filters.checkValidity() || (min !== '' && max !== '' && Number(min) > Number(max))) {
        field('filter-status').textContent = 'Enter a valid price range.';
        return;
    }
    const books = allBooks.filter(book =>
        (!search || [book.title, book.short_title].some(title => String(title ?? '').toLocaleLowerCase().includes(search))) &&
        (!author || book.author === author) &&
        (!category || book.category === category) &&
        (min === '' || (book.price != null && book.price >= Number(min))) &&
        (max === '' || (book.price != null && book.price <= Number(max)))
    );
    const numeric = (key, direction) => (a, b) => {
        if (a[key] == null) return b[key] == null ? 0 : 1;
        if (b[key] == null) return -1;
        return direction * (a[key] - b[key]);
    };
    const sorts = {
        titleAsc: (a, b) => compareText(a.short_title || a.title, b.short_title || b.title),
        titleDesc: (a, b) => compareText(b.short_title || b.title, a.short_title || a.title),
        priceAsc: numeric('price', 1),
        priceDesc: numeric('price', -1),
        yearAsc: numeric('year', 1),
        yearDesc: numeric('year', -1)
    };
    const compare = sorts[field('sort').value];
    if (compare) books.sort(compare);
    books.forEach(create_goods);
    field('filter-status').textContent = books.length ? `${books.length} of ${allBooks.length} books` : 'No matching books.';
}

async function load_goods() {
    try {
        const response = await fetch('/api/books');
        if (!response.ok) throw new Error('Failed to load books');
        allBooks = await response.json();
        fillOptions('author', 'author');
        fillOptions('category', 'category');
        applyFilters();
    } catch (error) {
        console.error(error);
        field('filter-status').textContent = 'Failed to load books.';
    }
}
filters.addEventListener('input', applyFilters);
filters.addEventListener('submit', event => event.preventDefault());
filters.addEventListener('reset', () => queueMicrotask(applyFilters));
load_goods();

// Use the original book data rather than card child positions.
field('main').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const book = allBooks.find(item => String(item.id) === button.parentElement.dataset.bookId);
    if (!book) return;
    const title = book.short_title || book.title;
    if (localStorage.getItem(title) === null) {
        localStorage.setItem(title, JSON.stringify({
            title, subtitle: book.author, type: book.category,
            price: Number(book.price).toFixed(2), src: book.id,
            contity_stock: null, contity: 1
        }));
    }
});
