(() => {
  if (!window.wp || !wp.element || !window.experimentoBlocksData) return;
  const { createElement: h, useEffect, useMemo, useState } = wp.element;
  const apiBase = window.experimentoBlocksData.root;

  const decodeHtml = (value = '') => {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = value;
    return (wrapper.textContent || wrapper.innerText || '').trim();
  };

  function PostsExplorer({ mount }) {
    const config = {
      title: mount.dataset.title || 'Explorar posts',
      description: mount.dataset.description || '',
      postsPerPage: Number(mount.dataset.postsPerPage || 12),
      showSearch: mount.dataset.showSearch !== 'false',
      showCategoryFilter: mount.dataset.showCategoryFilter !== 'false',
      showTagFilter: mount.dataset.showTagFilter !== 'false'
    };

    const [posts, setPosts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [tags, setTags] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedTag, setSelectedTag] = useState('');
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
      const requests = [];
      if (config.showCategoryFilter) requests.push(fetch(`${apiBase}/categories?per_page=100`).then(r => r.json()));
      else requests.push(Promise.resolve([]));
      if (config.showTagFilter) requests.push(fetch(`${apiBase}/tags?per_page=100`).then(r => r.json()));
      else requests.push(Promise.resolve([]));
      Promise.all(requests)
        .then(([cats, tagList]) => {
          setCategories(Array.isArray(cats) ? cats : []);
          setTags(Array.isArray(tagList) ? tagList : []);
        })
        .catch(() => {});
    }, []);

    useEffect(() => {
      const controller = new AbortController();
      const params = new URLSearchParams({ per_page: String(config.postsPerPage), _embed: '1' });
      if (selectedCategory) params.set('categories', selectedCategory);
      if (selectedTag) params.set('tags', selectedTag);
      if (config.showSearch && search.trim()) params.set('search', search.trim());

      setLoading(true);
      setError('');
      fetch(`${apiBase}/posts?${params.toString()}`, { signal: controller.signal })
        .then(async (response) => {
          if (!response.ok) throw new Error('Falha ao carregar posts');
          return response.json();
        })
        .then((data) => setPosts(Array.isArray(data) ? data : []))
        .catch((err) => {
          if (err.name !== 'AbortError') setError('Não foi possível carregar os posts agora.');
        })
        .finally(() => setLoading(false));
      return () => controller.abort();
    }, [selectedCategory, selectedTag, search]);

    const selectedCategoryName = useMemo(() => categories.find((item) => String(item.id) === String(selectedCategory))?.name || '', [categories, selectedCategory]);
    const selectedTagName = useMemo(() => tags.find((item) => String(item.id) === String(selectedTag))?.name || '', [tags, selectedTag]);

    return h('div', { className: 'experimento-posts-explorer__app' }, [
      h('div', { className: 'experimento-posts-explorer__head', key: 'head' }, [
        h('span', { className: 'experimento-posts-explorer__badge', key: 'badge' }, 'Conteúdo dinâmico'),
        h('h2', { className: 'experimento-posts-explorer__title', key: 'title' }, config.title),
        config.description ? h('p', { className: 'experimento-posts-explorer__description', key: 'description' }, config.description) : null,
      ]),
      h('div', { className: 'experimento-posts-explorer__filters', key: 'filters' }, [
        config.showSearch ? h('label', { className: 'experimento-posts-explorer__filter experimento-posts-explorer__filter--search', key: 'search-label' }, [
          h('span', { key: 'search-text' }, 'Buscar'),
          h('input', { key: 'search-input', type: 'search', value: search, placeholder: 'Ex.: OpenClaw, WordPress, SEO', onChange: (e) => setSearch(e.target.value) })
        ]) : null,
        config.showCategoryFilter ? h('label', { className: 'experimento-posts-explorer__filter', key: 'cat-label' }, [
          h('span', { key: 'cat-text' }, 'Categoria'),
          h('select', { key: 'cat-select', value: selectedCategory, onChange: (e) => setSelectedCategory(e.target.value) }, [
            h('option', { value: '', key: 'all-cats' }, 'Todas'),
            ...categories.map((cat) => h('option', { value: cat.id, key: `cat-${cat.id}` }, `${cat.name} (${cat.count})`))
          ])
        ]) : null,
        config.showTagFilter ? h('label', { className: 'experimento-posts-explorer__filter', key: 'tag-label' }, [
          h('span', { key: 'tag-text' }, 'Tag'),
          h('select', { key: 'tag-select', value: selectedTag, onChange: (e) => setSelectedTag(e.target.value) }, [
            h('option', { value: '', key: 'all-tags' }, 'Todas'),
            ...tags.map((tag) => h('option', { value: tag.id, key: `tag-${tag.id}` }, `${tag.name} (${tag.count})`))
          ])
        ]) : null,
        h('button', { type: 'button', className: 'experimento-posts-explorer__reset', key: 'reset', onClick: () => { setSearch(''); setSelectedCategory(''); setSelectedTag(''); } }, 'Limpar filtros')
      ]),
      h('div', { className: 'experimento-posts-explorer__active-filters', key: 'active-filters' }, [
        selectedCategoryName ? h('span', { className: 'experimento-posts-explorer__pill', key: 'cat-pill' }, `Categoria: ${selectedCategoryName}`) : null,
        selectedTagName ? h('span', { className: 'experimento-posts-explorer__pill', key: 'tag-pill' }, `Tag: ${selectedTagName}`) : null,
        search.trim() ? h('span', { className: 'experimento-posts-explorer__pill', key: 'search-pill' }, `Busca: ${search.trim()}`) : null
      ]),
      loading ? h('div', { className: 'experimento-posts-explorer__state', key: 'loading' }, 'Carregando posts...') : null,
      error ? h('div', { className: 'experimento-posts-explorer__state experimento-posts-explorer__state--error', key: 'error' }, error) : null,
      !loading && !error && posts.length === 0 ? h('div', { className: 'experimento-posts-explorer__state', key: 'empty' }, 'Nenhum post encontrado para os filtros atuais.') : null,
      h('div', { className: 'experimento-posts-explorer__grid', key: 'grid' }, posts.map((post) => {
        const image = post._embedded?.['wp:featuredmedia']?.[0]?.source_url || '';
        const excerpt = decodeHtml(post.excerpt?.rendered || '').trim();
        const title = decodeHtml(post.title?.rendered || 'Sem título');
        const date = new Date(post.date).toLocaleDateString('pt-BR');
        return h('article', { className: 'experimento-posts-explorer__card', key: `post-${post.id}` }, [
          image ? h('a', { href: post.link, className: 'experimento-posts-explorer__card-image-wrap', key: 'image-link' }, [h('img', { src: image, alt: title, className: 'experimento-posts-explorer__card-image', loading: 'lazy' })]) : null,
          h('div', { className: 'experimento-posts-explorer__card-body', key: 'body' }, [
            h('div', { className: 'experimento-posts-explorer__card-meta', key: 'meta' }, date),
            h('h3', { className: 'experimento-posts-explorer__card-title', key: 'title' }, [h('a', { href: post.link }, title)]),
            h('p', { className: 'experimento-posts-explorer__card-excerpt', key: 'excerpt' }, excerpt || 'Abra o post para ver o conteúdo completo.'),
            h('a', { href: post.link, className: 'experimento-posts-explorer__card-link', key: 'link' }, 'Ler post completo →')
          ])
        ]);
      }))
    ]);
  }

  document.querySelectorAll('.experimento-posts-explorer').forEach((block) => {
    const mount = block.querySelector('.experimento-posts-explorer__mount');
    if (!mount) return;
    wp.element.render(h(PostsExplorer, { mount: block }), mount);
  });
})();
