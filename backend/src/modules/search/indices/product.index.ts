export const PRODUCT_INDEX = 'products';

export const productIndexSettings = {
  settings: {
    analysis: {
      analyzer: {
        turkish_custom: {
          type: 'custom',
          tokenizer: 'standard',
          filter: ['lowercase', 'turkish_stemmer', 'turkish_stop'],
        },
        autocomplete: {
          type: 'custom',
          tokenizer: 'autocomplete_tokenizer',
          filter: ['lowercase'],
        },
        autocomplete_search: {
          type: 'custom',
          tokenizer: 'standard',
          filter: ['lowercase'],
        },
      },
      tokenizer: {
        autocomplete_tokenizer: {
          type: 'edge_ngram',
          min_gram: 2,
          max_gram: 15,
          token_chars: ['letter', 'digit'],
        },
      },
      filter: {
        turkish_stemmer: {
          type: 'stemmer',
          language: 'turkish',
        },
        turkish_stop: {
          type: 'stop',
          stopwords: '_turkish_',
        },
      },
    },
  },
  mappings: {
    properties: {
      name: {
        type: 'text',
        analyzer: 'turkish_custom',
        fields: {
          autocomplete: {
            type: 'text',
            analyzer: 'autocomplete',
            search_analyzer: 'autocomplete_search',
          },
          keyword: {
            type: 'keyword',
          },
        },
      },
      brand: {
        type: 'text',
        analyzer: 'turkish_custom',
        fields: {
          keyword: {
            type: 'keyword',
          },
        },
      },
      description: {
        type: 'text',
        analyzer: 'turkish_custom',
      },
      slug: {
        type: 'keyword',
      },
      categoryId: {
        type: 'keyword',
      },
      categoryName: {
        type: 'text',
        analyzer: 'turkish_custom',
        fields: {
          keyword: {
            type: 'keyword',
          },
        },
      },
      minPrice: {
        type: 'float',
      },
      maxPrice: {
        type: 'float',
      },
      merchantCount: {
        type: 'integer',
      },
      isActive: {
        type: 'boolean',
      },
      imageUrl: {
        type: 'keyword',
        index: false,
      },
      updatedAt: {
        type: 'date',
      },
    },
  },
};
