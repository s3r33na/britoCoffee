import {
  Component,
  effect,
  inject,
  Injector,
  signal,
  OnInit,
  AfterViewInit,
  OnDestroy,
  computed,
  ElementRef,
  ViewChild,
} from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MenuService } from '../../core/menu';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('heroScroller') heroScroller!: ElementRef<HTMLDivElement>;
  @ViewChild('searchBar') searchBar!: ElementRef;
  @ViewChild('searchInput') searchInput!: ElementRef;
  @ViewChild('sidebarElement') sidebarElement!: ElementRef;
  @ViewChild('sidebarBackdrop') sidebarBackdrop!: ElementRef;
  @ViewChild('itemModal') itemModal!: ElementRef;
@ViewChild('aboutModal') aboutModal!: ElementRef;

  menuService = inject(MenuService);
  private injector = inject(Injector);
  private autoScrollTween?: gsap.core.Tween;
  private userInteracting = false;
  private resumeTimeout?: ReturnType<typeof setTimeout>;
  private hasAnimated = false;

  menuCategories = signal<any[]>([]);
  activeCategory = signal<string>('');
  isSearchOpen = signal(false);
  isSidebarOpen = signal(false);
  searchQuery = signal<string>('');
  selectedItem = signal<any>(null);
  isAboutOpen = signal(false);

  filteredCategories = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const allCategories = this.menuCategories();

    if (!query) return allCategories;

    return allCategories
      .map((category) => {
        const matchingItems = category.items.filter((item: any) => {
          const nameMatch = (item.item || '').toLowerCase().includes(query);
          const descMatch = (item.description || item.note || '').toLowerCase().includes(query);
          return nameMatch || descMatch;
        });

        return { ...category, items: matchingItems };
      })
      .filter((category) => category.items.length > 0);
  });

  heroImages = signal([
    {
      src: 'https://tb-static.uber.com/prod/image-proc/processed_images/713056d83fae733fa346d35a22326c78/bb3c0a72d9475b425c5ee9e6ea716d2f.jpeg',
      alt: 'Coffee 1',
      title: 'Freshly Brewed',
      subtitle: 'Crafted with care',
    },
    {
      src: 'images/hero2.png',
      alt: 'Coffee 2',
      title: 'Morning Ritual',
      subtitle: 'Warm, smooth, inviting',
    },
    {
      src: 'images/ColdBrew.png',
      alt: 'Coffee 3',
      title: 'Sweet Moments',
      subtitle: 'Coffee and dessert pairings',
    },
    {
      src: 'images/CupBrito.png',
      alt: 'Coffee 4',
      title: 'Brito Specials',
      subtitle: 'Signature drinks to explore',
    },
    {
      src: 'images/hero.png',
      alt: 'Coffee 4',
      title: 'Brito Specials',
      subtitle: 'Signature drinks to explore',
    },
    {
      src: 'images/hero3.png',
      alt: 'Coffee 4',
      title: 'Brito Specials',
      subtitle: 'Signature drinks to explore',
    },
    {
      src: 'images/hero4.png',
      alt: 'Coffee 4',
      title: 'Brito Specials',
      subtitle: 'Signature drinks to explore',
    },
    {
      src: 'images/hero5.png',
      alt: 'Coffee 4',
      title: 'Brito Specials',
      subtitle: 'Signature drinks to explore',
    },
    {
      src: 'images/hero6.png',
      alt: 'Coffee 4',
      title: 'Brito Specials',
      subtitle: 'Signature drinks to explore',
    },
    {
      src: 'images/hero7.png',
      alt: 'Coffee 4',
      title: 'Brito Specials',
      subtitle: 'Signature drinks to explore',
    },
    {
      src: 'images/hero8.png',
      alt: 'Coffee 4',
      title: 'Brito Specials',
      subtitle: 'Signature drinks to explore',
    },
    {
      src: 'images/hero9.png',
      alt: 'Coffee 4',
      title: 'Brito Specials',
      subtitle: 'Signature drinks to explore',
    },
  ]);

  ngOnInit() {
    this.menuService.loadMenu();
  }

  ngAfterViewInit() {
    effect(
      () => {
        const data = this.menuService.menuState();

        if (data?.menu) {
          this.parseData(data.menu);

          if (!this.hasAnimated) {
            this.hasAnimated = true;

            setTimeout(() => {
              this.initAnimations();
            }, 0);
          }
        }
      },
      { injector: this.injector },
    );
  }

  ngOnDestroy() {
    if (this.autoScrollTween) {
      this.autoScrollTween.kill();
    }
    if (this.resumeTimeout) {
      clearTimeout(this.resumeTimeout);
    }
  }

  onSearchInput(event: Event) {
    const target = event.target as HTMLInputElement;
    this.searchQuery.set(target.value);
    setTimeout(() => ScrollTrigger.refresh(), 100);
  }

  toggleSearch() {
    const opening = !this.isSearchOpen();
    this.isSearchOpen.set(opening);

    if (opening) {
      gsap.to(this.searchBar.nativeElement, {
        width: '100%',
        duration: 0.6,
        ease: 'expo.inOut',
      });

      gsap.to(this.searchInput.nativeElement, {
        opacity: 1,
        x: 5,
        delay: 0.2,
        duration: 0.4,
        onComplete: () => this.searchInput.nativeElement.focus(),
      });
    } else {
      gsap.to(this.searchBar.nativeElement, {
        width: '44px',
        duration: 0.5,
        ease: 'expo.inOut',
      });

      gsap.to(this.searchInput.nativeElement, { opacity: 0, x: 0, duration: 0.2 });
    }
  }

  toggleSidebar() {
    const opening = !this.isSidebarOpen();
    this.isSidebarOpen.set(opening);

    if (opening) {
      gsap.to(this.sidebarBackdrop.nativeElement, { autoAlpha: 1, duration: 0.3 });
      gsap.to(this.sidebarElement.nativeElement, { x: 0, duration: 0.5, ease: 'power3.out' });
      gsap.fromTo(
        '.sidebar-btn',
        { x: 30, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.4, stagger: 0.1, delay: 0.2, ease: 'power2.out' },
      );
    } else {
      gsap.to(this.sidebarElement.nativeElement, { x: '100%', duration: 0.4, ease: 'power3.in' });
      gsap.to(this.sidebarBackdrop.nativeElement, { autoAlpha: 0, duration: 0.3, delay: 0.1 });
    }
  }
  openItem(item: any) {
    this.selectedItem.set(item);

    // Give the browser 50 milliseconds to render the invisible HTML frame
    setTimeout(() => {
      const modal = this.itemModal?.nativeElement;
      if (!modal) return;

      // 1. Smoothly bring the main container in
      gsap.to(modal, {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.5,
        ease: 'power3.out',
      });

      // 2. Cascade the inner elements upward smoothly
      gsap.to('.modal-stagger', {
        y: 0,
        opacity: 1,
        duration: 0.6,
        stagger: 0.08,
        delay: 0.1,
        ease: 'power3.out',
      });
    }, 50);
  }

  closeItem() {
    const modal = this.itemModal?.nativeElement;
    if (!modal) {
      this.selectedItem.set(null);
      return;
    }

    // Shrink, fade, and drop it back down smoothly
    gsap.to(modal, {
      opacity: 0,
      scale: 0.95,
      y: 15,
      duration: 0.35,
      ease: 'power3.in',
      onComplete: () => {
        // Only clear the item AFTER it is completely invisible
        this.selectedItem.set(null);
      },
    });
  }
  parseData(menu: any) {
    if (!menu) return;

    const parsed: any[] = [];

    if (menu.drinks) {
      for (const [key, value] of Object.entries(menu.drinks)) {
        if (Array.isArray(value)) {
          parsed.push({ name: key.replaceAll('_', ' '), items: value });
        } else if (value && typeof value === 'object' && 'options' in value) {
          const metodosData = value as { options: string[]; price_12oz: number };
          const formattedItems = metodosData.options.map((opt) => ({
            item: opt,
            price: metodosData.price_12oz,
          }));

          parsed.push({
            name: key.replaceAll('_', ' '),
            items: formattedItems,
          });
        }
      }
    }

    if (menu.food) {
      for (const [key, value] of Object.entries(menu.food)) {
        if (Array.isArray(value)) {
          parsed.push({ name: key.replaceAll('_', ' '), items: value });
        } else if (value && typeof value === 'object' && 'items' in value) {
          const categoryData = value as { items: any[]; note?: string };

          parsed.push({
            name: key.replaceAll('_', ' '),
            items: categoryData.items,
            note: categoryData.note,
          });
        }
      }
    }

    this.menuCategories.set(parsed);

    if (parsed.length && !this.activeCategory()) {
      this.activeCategory.set(parsed[0].name);
    }
  }
openAbout() {
    // If the sidebar is open, close it first so they don't overlap
    if (this.isSidebarOpen()) {
      this.toggleSidebar();
    }

    this.isAboutOpen.set(true);

    // Give Angular 50ms to render the HTML before animating
    setTimeout(() => {
      const modal = this.aboutModal?.nativeElement;
      if (!modal) return;

      gsap.to(modal, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'power3.out' });
      gsap.to('.about-stagger', { 
        y: 0, 
        opacity: 1, 
        duration: 0.6, 
        stagger: 0.08, 
        delay: 0.1, 
        ease: 'power3.out' 
      });
    }, 50);
  }

  // 3. Add the function to close the About modal
  closeAbout() {
    const modal = this.aboutModal?.nativeElement;
    if (!modal) {
      this.isAboutOpen.set(false);
      return;
    }

    gsap.to(modal, {
      opacity: 0, 
      scale: 0.95, 
      y: 15, 
      duration: 0.35, 
      ease: 'power3.in',
      onComplete: () => {
        this.isAboutOpen.set(false);
      }
    });
  }
  getPrice(item: any): number | string {
    if (item.price) return item.price;
    if (item.prices) return Object.values(item.prices)[0] as string;
    return '';
  }

  formatId(categoryName: string): string {
    return categoryName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '-')
      .replace(/[^\w-]/g, '');
  }

  scrollToCategory(categoryName: string) {
    this.activeCategory.set(categoryName);

    const targetId = this.formatId(categoryName);
    const element = document.getElementById(targetId);

    if (element) {
      const y = element.getBoundingClientRect().top + window.scrollY - 24;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }

  getCategoryIcon(categoryName: string): string {
    const name = categoryName.toLowerCase();

    if (name.includes('coffee')) return 'fa-solid fa-coffee text-xl text-[#F8F6F2]';
    if (name.includes('hot drinks')) return 'fa-solid fa-mug-hot text-xl text-[#F8F6F2]';
    if (name.includes('frappe')) return 'fa-solid fa-glass-water text-xl text-[#F8F6F2]';
    if (name.includes('fresh')) return 'fa-solid fa-glass-water-droplet text-xl text-[#F8F6F2]';
    if (name.includes('smoothie')) return 'fa-solid fa-blender text-xl text-[#F8F6F2]';
    if (name.includes('special')) return 'fa-solid fa-champagne-glasses text-xl text-[#F8F6F2]';
    if (name.includes('metodo')) return 'fa-solid fa-mug-saucer text-xl text-[#F8F6F2]';  
    if (name.includes('morning')) return 'fa-solid fa-bread-slice text-xl text-[#F8F6F2]';
    if (name.includes('hamburger') || name.includes('burger'))
      return 'fa-solid fa-burger text-xl text-[#F8F6F2]';
    if (name.includes('meal')) return 'fa-solid fa-drumstick-bite text-xl text-[#F8F6F2]';
    if (name.includes('hotdog')) return 'fa-solid fa-hotdog text-xl text-[#F8F6F2]';
    if (name.includes('snack')) return 'fa-solid fa-croissant text-xl text-[#F8F6F2]';
    if (name.includes('delight') || name.includes('dessert'))
      return 'fa-solid fa-cake-candles text-xl text-[#F8F6F2]';

    return 'fa-solid fa-coffee text-xl text-[#F8F6F2]';
  }

  initAnimations() {
    ScrollTrigger.getAll().forEach((t) => t.kill());

    this.animateHeader();
    this.animateCategories();
    this.animateMenuSections();
    this.animateMenuRows();
    this.animateFloatingPrices();
    this.initHeroAutoScroll();
    this.animateCategoryRail();
    this.centerActiveCategoryInRail(this.activeCategory());

    setTimeout(() => ScrollTrigger.refresh(), 200);
  }

  private animateHeader() {
    const tl = gsap.timeline();

    tl.from('header button', {
      y: -12,
      opacity: 0,
      duration: 0.45,
      stagger: 0.08,
      ease: 'power2.out',
    }).from(
      '.hero-card',
      {
        y: 24,
        opacity: 0,
        scale: 0.98,
        duration: 0.75,
        ease: 'power3.out',
      },
      '-=0.2',
    );
  }

  private animateCategories() {
    const buttons = document.querySelectorAll('.category-btn');

    if (!buttons.length) return;

    gsap.from(buttons, {
      x: -20,
      opacity: 0,
      duration: 0.45,
      stagger: 0.05,
      ease: 'power2.out',
    });
  }

  private animateMenuSections() {
    const sections = gsap.utils.toArray('.menu-section');

    sections.forEach((section: any) => {
      const header = section.querySelector('h2');

      if (!header) return;

      gsap.from(header, {
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
        y: 20,
        opacity: 0,
        duration: 0.55,
        ease: 'power2.out',
      });
    });
  }

  private animateMenuRows() {
    const sections = gsap.utils.toArray('.menu-section');

    sections.forEach((section: any) => {
      const rows = section.querySelectorAll('.menu-row');
      if (rows.length > 0) {
        gsap.from(rows, {
          scrollTrigger: {
            trigger: section,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
          y: 40,
          opacity: 0,
          rotateX: -15,
          transformOrigin: 'center top',
          stagger: 0.1,
          duration: 1.2,
          ease: 'expo.out',
          force3D: true,
          clearProps: 'transform',
        });
      }
    });
  }

  private animateFloatingPrices() {
    gsap.killTweensOf('.price-float');

    gsap.utils.toArray('.price-float').forEach((el: any) => {
      gsap.to(el, {
        y: gsap.utils.random(-6, -3),
        duration: gsap.utils.random(1.8, 2.8),
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: gsap.utils.random(0, 1.2),
      });
    });
  }

  private animateCategoryRail(): void {
    const railButtons = document.querySelectorAll('.category-btn');

    if (railButtons.length > 0) {
      gsap.set(railButtons, { opacity: 0, x: -40 });

      gsap.to(railButtons, {
        x: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.07,
        ease: 'back.out(1.4)',
      });
    }
  }

  private centerActiveCategoryInRail(categoryName: string) {
    const activeBtn = document.querySelector(`.category-btn[data-name="${categoryName}"]`);
    const rail = document.querySelector('.category-rail');

    if (activeBtn && rail) {
      gsap.to(rail, {
        scrollTo: {
          y: (activeBtn as HTMLElement).offsetTop - rail.clientHeight / 2,
          autoKill: true,
        },
        duration: 0.5,
        ease: 'power2.out',
      });
    }
  }

  private initHeroAutoScroll() {
    const scroller = this.heroScroller?.nativeElement;
    if (!scroller) return;

    const self = this;

    const getStep = () => {
      const firstCard = scroller.querySelector('.hero-slide-card') as HTMLElement | null;
      if (!firstCard) return 300;

      const styles = window.getComputedStyle(scroller);
      const gap = parseFloat(styles.gap || '16');

      return firstCard.offsetWidth + gap;
    };

    const startAutoScroll = () => {
      self.autoScrollTween?.kill();

      const loop = () => {
        const maxScroll = scroller.scrollWidth - scroller.clientWidth;
        // Increased buffer to 20px to perfectly catch the end on all devices
        const isAtEnd = scroller.scrollLeft >= maxScroll - 20;

        const next = isAtEnd ? 0 : scroller.scrollLeft + getStep();

        gsap.to(scroller, {
          scrollLeft: next,
          duration: 1.2,
          ease: 'power2.inOut',
          onComplete: () => {
            if (!self.userInteracting) {
              self.autoScrollTween = gsap.delayedCall(2.2, loop);
            }
          },
        });
      };

      self.autoScrollTween = gsap.delayedCall(2.2, loop);
    };

    const stopAutoScroll = () => {
      self.autoScrollTween?.kill();
      gsap.killTweensOf(scroller);
    };

    const pauseAndResume = () => {
      self.userInteracting = true;
      stopAutoScroll();

      if (self.resumeTimeout) clearTimeout(self.resumeTimeout);

      self.resumeTimeout = setTimeout(() => {
        self.userInteracting = false;
        startAutoScroll();
      }, 3000); // Waits 3 seconds after the user stops touching before auto-scrolling again
    };

    startAutoScroll();

    // The Fix: We only listen to actual physical human inputs now, NOT the generic 'scroll' event.
    scroller.addEventListener('mouseenter', pauseAndResume);
    scroller.addEventListener('mouseleave', pauseAndResume);
    scroller.addEventListener('touchstart', pauseAndResume, { passive: true });
    scroller.addEventListener('touchmove', pauseAndResume, { passive: true });
    scroller.addEventListener('mousedown', pauseAndResume, { passive: true }); // For desktop clicking
    scroller.addEventListener('wheel', pauseAndResume, { passive: true }); // For trackpad/mousewheel
  }

  getImageUrl(itemName: string): string {
    const imageMap: { [key: string]: string } = {
      'A.M. BURGER': 'A.M_Burger.png',
      CHAPIN: 'Chapín.png',
      'PANINI JAMÓN Y QUESO': 'PaniniJamónyQueso.png',
      'ENSALADA CESAR': 'EnsaladaCésar.png',
      'ENSALADA ORIENTAL': 'EnsaladaOriental.png',
      'PHILLY CHEESESTEAK': 'PhillyCheesesteak.png',
      CLÁSICA: 'HamburgerClásica.png',
      BARBACOA: 'HamburgerBarbacoa.png',
      'ANGUS STEAK BURGUER': 'AngusSteakBurger.png',
      'AMERICAN DOG': 'AmericanDog.png',
      'PAPAS A LA MEXICANA': 'papasalamexicana.png',
      'PAPAS CHILLI': 'papasChilli.png',
      'QUESADILLA JAMÓN Y QUESO': 'QuesadillaJamónyQueso.png',
      'QUESADILLA TRIPLE QUESO': 'QuesadillaTripleQueso.png',
      'CROISSANT DOBLE DE JAMÓN Y QUESO': 'CroissantDobledeJamónyQueso.png',
      'CROISSANT DOBLE TRIPLE QUESO': 'CroissantDobleTripleQueso.png',
      'PASTEL TRES LECHES': 'PastelTresLeches.png',
      CHESSECAKE: 'Chessecake.png',
      'PASTEL DE ZANAHORIA': 'PasteldeZanahoria.png',
      'POUND CAKE DE AMAPOLA Ó BANANO': 'PoundCakedeBanano.png',
      CREPAS: 'Crepas.png',
      Americano: 'Americano.png',
      Latte: 'Latte.png',
      Capuccino: 'Capuccino.png',
      'Hot chocolate': 'HotChocolate.png',
      Espresso: 'Espresso.png',
      Cortado: 'Cortado.png',
      Macchiato: 'Macchiato.png',
      Tea: 'Tea.png',
      Matcha: 'Matcha.png',
      'Chai (Original, vainilla)': 'ChaiOriginal.png',
      'Iced Coffee': 'IcedCoffee.png',
      'Iced Latte': 'IcedLatte.png',
      'Iced Cappuccino': 'IcedCappuccino.png',
      'Iced Moccha': 'IcedMoccha.png',
      'Iced Caramel Macchiato': 'IcedCaramelMacchiato.png',
      'Iced Tea': 'IcedTea16oz.png',
      'Cafecito Cubano': 'CafecitoCubano de12oz.png',
      'Espresso Tonic': 'EspressoTonicde12oz.png',
      'Orange Cofee': 'OrangeCoffeede12oz.png',
      'Frozen Limonada': 'FrozenLimonada.png',
      'Frozen Naranjada': 'FrozenNaranjada.png',
      Fresa: 'SmoothiedeFresa.png',
      Mango: 'SmoothiedeMango.png',
      'Manzana Verde': 'SmoothiedeManzanaVerde.png',
      'Piña Colada': 'SmoothiedePiñaColada.png',
      Original: 'FrappéOriginal.png',
      Amaretto: 'FrappédeAmaretto.png',
      Hazelnut: 'FrappéHazelnut.png',
      Vainilla: 'FrappédeVainilla.png',
      'Vainilla Sugar Free': 'FrappédeVainillaSugarFree.png',
      Kiwi: 'FrappéKiwi.png',
      Pistacho: 'FrappéPistacho.png',
      Chocomenta: 'FrappédeChocomenta.png',
      'White Chocolate': 'FrappéWhiteChocolate.png',
    };

    const filename = imageMap[itemName];
    return filename ? `images/${filename}` : '';
  }
}
