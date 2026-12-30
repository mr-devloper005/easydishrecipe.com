import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const pagesContent = {
  home: {
    metadata: {
      title: 'Dishes, recipes and the people behind them',
      description: 'Browse dish photos, recipe ideas and the profiles of the people and brands behind them.',
      openGraphTitle: 'Dishes, recipes and the people behind them',
      openGraphDescription: 'Browse dish photos, recipe ideas and the profiles of the people and brands behind them.',
      keywords: ['dish photos', 'recipe ideas', 'food images', 'food profiles'],
    },
    hero: {
      badge: 'In the spotlight',
      title: 'Dishes worth cooking, and the people behind them',
      description: 'Browse image posts for your next meal, then meet the cooks and brands who share them.',
      primaryCta: { label: 'Browse images', href: '/image' },
      secondaryCta: { label: 'Meet the profiles', href: '/profile' },
    },
    intro: {
      paragraphs: ['Image posts and public profiles, in one place.'],
    },
    empty: {
      title: 'The first posts are on their way',
      description: 'Nothing has been published here yet. New images and profiles appear on this page as soon as they go live.',
    },
  },
  about: {
    description: `${slot4BrandConfig.siteName} brings together image posts and the profiles of the people and brands behind them.`,
    paragraphs: [
      'Start with a picture that catches your eye, open it to read the full post, then follow its category to find more like it.',
      'Profiles show who is sharing, with links to their own site when they have one.',
    ],
    values: [
      { title: 'Images first', description: 'Posts lead with the picture, shown whole and uncropped on its own page.' },
      { title: 'People and brands', description: 'Every profile has a page of its own, with contact details when they are provided.' },
      { title: 'Easy to come back to', description: 'Bookmark any post and find it again from the bookmark icon at the top of the page.' },
    ],
  },
  contact: {
    title: 'Contact us',
    description: 'Ask a question, suggest a dish, or tell us about a post that needs attention.',
    formTitle: 'Send a message',
    lanes: [
      { title: 'Share your work', body: 'Tell us about the images or profile you would like to see published.' },
      { title: 'Fix something', body: 'Send the link to the post and what should change.' },
      { title: 'Report a post', body: 'Use Flag content on the post, and its title is filled in for you.' },
    ],
  },

  search: {
    metadata: {
      title: 'Search',
      description: 'Search posts, topics, categories, and content across the site.',
    },
    hero: {
      title: 'Search',
      placeholder: 'Search images and profiles',
    },
  },
  create: {
    metadata: {
      title: 'Create',
      description: 'Create and submit new content for the site.',
    },
    locked: {
      title: 'Log in to draft a post',
      description: 'Drafts are saved in this browser. You need an account on this device to open the editor.',
    },
    hero: {
      title: 'Draft a post',
      description: 'Write it here and it stays saved in this browser. To have it published, send it to us from the contact page.',
    },
    submitLabel: 'Save draft',
    successTitle: 'Draft saved in this browser.',
  },
  auth: {
    login: {
      metadataDescription: 'Login page for this site.',
      title: 'Welcome back',
      description: 'Log in to pick up the drafts saved on this device.',
      formTitle: 'Log in',
      submitLabel: 'Log in',
      noAccount: 'No account matched these details. Create an account first, then log in.',
      success: 'Login successful. Redirecting...',
      createCta: 'Create an account',
    },
    signup: {
      metadataDescription: 'Signup page for this site.',
      title: 'Start drafting your own posts',
      description: 'Your account and drafts are kept in this browser, on this device only. Pick a password you do not use anywhere else.',
      formTitle: 'Create account',
      submitLabel: 'Create account',
      passwordShort: 'Use at least 4 characters for the password.',
      success: 'Account created successfully. Redirecting...',
      loginCta: 'Log in',
    },
  },
  detailPages: {
    article: {
      relatedTitle: 'Related articles',
      fallbackTitle: 'Article details',
    },
    listing: {
      relatedTitle: 'Related listings',
      fallbackTitle: 'Listing details',
    },
    image: {
      relatedTitle: 'Related visuals',
      fallbackTitle: 'Image details',
    },
    profile: {
      relatedTitle: 'Suggested articles',
      fallbackDescription: 'Profile details will appear here once available.',
      visitButton: 'Visit Official Site',
    },
  },
} as const
