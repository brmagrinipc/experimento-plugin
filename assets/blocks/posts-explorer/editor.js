(() => {
  const { registerBlockType } = wp.blocks;
  const { __ } = wp.i18n;
  const { InspectorControls, useBlockProps } = wp.blockEditor;
  const { PanelBody, RangeControl, TextControl, ToggleControl } = wp.components;
  const { createElement: h } = wp.element;

  registerBlockType('experimento/posts-explorer', {
    edit({ attributes, setAttributes }) {
      const blockProps = useBlockProps({ className: 'experimento-posts-explorer experimento-posts-explorer--editor' });

      return h('div', blockProps, [
        h(InspectorControls, { key: 'controls' }, [
          h(PanelBody, { title: __('Configurações da listagem', 'experimento-plugin'), initialOpen: true }, [
            h(TextControl, {
              key: 'title',
              label: __('Título', 'experimento-plugin'),
              value: attributes.title,
              onChange: (value) => setAttributes({ title: value })
            }),
            h(TextControl, {
              key: 'description',
              label: __('Descrição', 'experimento-plugin'),
              value: attributes.description,
              onChange: (value) => setAttributes({ description: value })
            }),
            h(RangeControl, {
              key: 'postsPerPage',
              label: __('Posts por página', 'experimento-plugin'),
              value: attributes.postsPerPage,
              min: 3,
              max: 24,
              onChange: (value) => setAttributes({ postsPerPage: value })
            }),
            h(ToggleControl, {
              key: 'showSearch',
              label: __('Mostrar busca', 'experimento-plugin'),
              checked: attributes.showSearch,
              onChange: (value) => setAttributes({ showSearch: value })
            }),
            h(ToggleControl, {
              key: 'showCategoryFilter',
              label: __('Mostrar filtro de categoria', 'experimento-plugin'),
              checked: attributes.showCategoryFilter,
              onChange: (value) => setAttributes({ showCategoryFilter: value })
            }),
            h(ToggleControl, {
              key: 'showTagFilter',
              label: __('Mostrar filtro de tag', 'experimento-plugin'),
              checked: attributes.showTagFilter,
              onChange: (value) => setAttributes({ showTagFilter: value })
            })
          ])
        ]),
        h('div', { className: 'experimento-posts-explorer__editor-preview', key: 'preview' }, [
          h('span', { className: 'experimento-posts-explorer__badge', key: 'badge' }, 'Bloco Gutenberg'),
          h('h3', { className: 'experimento-posts-explorer__title', key: 'title-preview' }, attributes.title),
          h('p', { className: 'experimento-posts-explorer__description', key: 'desc-preview' }, attributes.description),
          h('ul', { className: 'experimento-posts-explorer__editor-list', key: 'list' }, [
            h('li', { key: 'posts' }, `Posts por página: ${attributes.postsPerPage}`),
            h('li', { key: 'search' }, `Busca: ${attributes.showSearch ? 'ativa' : 'oculta'}`),
            h('li', { key: 'cat' }, `Categorias: ${attributes.showCategoryFilter ? 'ativas' : 'ocultas'}`),
            h('li', { key: 'tag' }, `Tags: ${attributes.showTagFilter ? 'ativas' : 'ocultas'}`)
          ]),
          h('div', { className: 'experimento-posts-explorer__editor-note', key: 'note' }, 'A listagem dinâmica é renderizada no front-end via REST API e React.')
        ])
      ]);
    },
    save() {
      return null;
    }
  });
})();
