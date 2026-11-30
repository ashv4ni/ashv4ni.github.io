(() => {
  const STORAGE_KEY = 'site-language-v2';
  const DEFAULT_LANG = 'en';

  const en = {
    'tabs.home': 'Home',
    'tabs.categories': 'Categories',
    'tabs.tags': 'Tags',
    'tabs.archives': 'Archives',
    'tabs.cve-record': 'CVE Record',
    'tabs.about': 'About',
    'tabs.projects': 'Projects',
    'tabs.code': 'Code',
    'theme.light': 'Light',
    'theme.dark': 'Dark',
    'theme.system': 'System',
    'theme.toggle': 'Dark mode',
    'nav.skip': 'Skip to content',
    'nav.open': 'Open menu',
    'nav.close': 'Close menu',
    'nav.back_to_top': 'Back to top',
    'home.featured': 'Featured article',
    'home.pinned': 'Pinned posts',
    'home.latest': 'Latest posts',
    'cve.intro': 'Publicly disclosed vulnerabilities credited to ashv4ni.',
    'cve.search': 'Search all records on CVE.org',
    'cve.credited': 'credited CVEs',
    'cve.affected': 'Affected',
    'cve.type': 'Vulnerability type',
    'search.open': 'Search',
    'search.hint': 'Search...',
    'search.cancel': 'Cancel',
    'layout.post': 'Post',
    'layout.category': 'Category',
    'layout.tag': 'Tag',
    'panel.lastmod': 'Recently Updated',
    'panel.trending_tags': 'Trending Tags',
    'panel.toc': 'Contents',
    'panel.close_toc': 'Close contents',
    'panel.activity': 'Activity',
    'post.posted': 'Posted',
    'post.updated': 'Updated',
    'post.written_by': 'By',
    'post.share': 'Share',
    'post.relate_posts': 'Further Reading',
    'post.read_time_unit': 'min',
    'post.read_time_prompt': 'read',
    'copyright.brief': 'Some rights reserved.',
    'categories.category_singular': 'category',
    'categories.category_plural': 'categories',
    'categories.post_singular': 'post',
    'categories.post_plural': 'posts'
  };

  const vi = {
    'tabs.home': 'Trang chủ',
    'tabs.categories': 'Các danh mục',
    'tabs.tags': 'Các thẻ',
    'tabs.archives': 'Lưu trữ',
    'tabs.cve-record': 'CVE Record',
    'tabs.about': 'Giới thiệu',
    'tabs.projects': 'Dự án',
    'tabs.code': 'Code',
    'theme.light': 'Sáng',
    'theme.dark': 'Tối',
    'theme.system': 'Hệ thống',
    'theme.toggle': 'Chế độ tối',
    'nav.skip': 'Đến nội dung',
    'nav.open': 'Mở menu',
    'nav.close': 'Đóng menu',
    'nav.back_to_top': 'Về đầu trang',
    'home.featured': 'Bài nổi bật',
    'home.pinned': 'Bài ghim',
    'home.latest': 'Bài mới',
    'cve.intro': 'Các CVE đã công bố có ghi nhận đóng góp của ashv4ni.',
    'cve.search': 'Tra cứu toàn bộ hồ sơ trên CVE.org',
    'cve.credited': 'CVE đã được ghi nhận',
    'cve.affected': 'Sản phẩm bị ảnh hưởng',
    'cve.type': 'Loại lỗ hổng',
    'search.open': 'Tìm kiếm',
    'search.hint': 'Tìm kiếm...',
    'search.cancel': 'Hủy',
    'layout.post': 'Bài viết',
    'layout.category': 'Danh mục',
    'layout.tag': 'Thẻ',
    'panel.lastmod': 'Mới cập nhật',
    'panel.trending_tags': 'Các thẻ thịnh hành',
    'panel.toc': 'Mục lục',
    'panel.close_toc': 'Đóng mục lục',
    'panel.activity': 'Hoạt động',
    'post.posted': 'Đăng lúc',
    'post.updated': 'Cập nhật lúc',
    'post.written_by': 'Viết bởi',
    'post.share': 'Chia sẻ',
    'post.relate_posts': 'Bài viết liên quan',
    'post.read_time_unit': 'phút',
    'post.read_time_prompt': 'đọc',
    'copyright.brief': 'Một số quyền được bảo lưu.',
    'categories.category_singular': 'danh mục',
    'categories.category_plural': 'danh mục',
    'categories.post_singular': 'bài viết',
    'categories.post_plural': 'bài viết'
  };

  const normalize = (lang) => (lang === 'vi' ? 'vi' : 'en');

  const collect = () => {
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      if (!element.dataset.i18nDefault) {
        element.dataset.i18nDefault = element.textContent;
      }
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
      if (!element.dataset.i18nDefaultPlaceholder) {
        element.dataset.i18nDefaultPlaceholder = element.getAttribute('placeholder') || '';
      }
    });
  };

  const apply = (lang) => {
    const current = normalize(lang);
    const dictionary = current === 'vi' ? vi : en;

    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const key = element.dataset.i18n;
      let text = dictionary[key] || element.dataset.i18nDefault;
      if (!text) return;
      if (element.dataset.i18nUppercase === 'true') text = text.toUpperCase();
      element.textContent = text;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
      const key = element.dataset.i18nPlaceholder;
      const text = dictionary[key] || element.dataset.i18nDefaultPlaceholder;
      if (text) element.setAttribute('placeholder', text);
    });

    document.querySelectorAll('[data-i18n-label]').forEach((element) => {
      const label = dictionary[element.dataset.i18nLabel];
      if (label) element.setAttribute('aria-label', label);
    });

    document.documentElement.dataset.contentLang = current;
    document.documentElement.lang = current === 'vi' ? 'vi-VN' : 'en';

    try {
      localStorage.setItem(STORAGE_KEY, current);
    } catch (_) {
      /* storage can be unavailable in private mode */
    }

    document.querySelectorAll('[data-lang-switch]').forEach((button) => {
      const active = button.dataset.langSwitch === current;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    collect();

    let saved = DEFAULT_LANG;
    try {
      saved = normalize(localStorage.getItem(STORAGE_KEY) || DEFAULT_LANG);
    } catch (_) {
      saved = DEFAULT_LANG;
    }

    apply(saved);

    document.querySelectorAll('[data-lang-switch]').forEach((button) => {
      button.addEventListener('click', () => apply(button.dataset.langSwitch));
    });
  });
})();
