import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './landing-page.css';
import { deliveryApi } from '../../delivery/api/deliveryApi';

/*
  ẢNH CẦN CHUẨN BỊ:

  1) Hero slider:
  - /images/landing/Slider1.jpg
  - /images/landing/Slider2.jpg
  - /images/landing/Slider3.jpg

  2) Thực đơn nổi bật:
  - /images/menu/food1.jpg
  - /images/menu/food2.jpg
  - /images/menu/food3.jpg
  - /images/menu/food4.jpg

  Nếu chưa có ảnh thật, có thể dùng ảnh tạm nhưng giữ đúng tên file.
*/

const heroSlides = [
  {
    image: '/images/landing/Slider1.jpg',
    alt: 'Banner khuyến mãi 1',
  },
  {
    image: '/images/landing/Slider2.jpg',
    alt: 'Banner khuyến mãi 2',
  },
  {
    image: '/images/landing/Slider3.jpg',
    alt: 'Banner khuyến mãi 3',
  },
];

const fallbackFeaturedMenu = [
  {
    title: 'Burger bò phô mai',
    description: 'Thịt bò nướng, phô mai tan chảy, rau tươi.',
    price: '79.000đ',
    image: '/images/menu/food1.jpg',
  },
  {
    title: 'Gà rán giòn cay',
    description: 'Vỏ giòn đậm vị, phù hợp ăn tại chỗ hoặc mang đi.',
    price: '69.000đ',
    image: '/images/menu/food2.jpg',
  },
  {
    title: 'Pizza hải sản',
    description: 'Đế mỏng, phô mai nhiều, topping hấp dẫn.',
    price: '129.000đ',
    image: '/images/menu/food3.jpg',
  },
  {
    title: 'Combo khoai & nước',
    description: 'Ăn kèm tiết kiệm, phù hợp cho đơn hàng nhanh.',
    price: '49.000đ',
    image: '/images/menu/food4.jpg',
  },
];

const fallbackPromoCodes = [
  {
    code: 'Mã VNLNEW',
    text: 'Giảm 20% cho đơn đầu tiên.',
  },
  {
    code: 'Mã LUNCH25',
    text: 'Ưu đãi buổi trưa cho dân văn phòng.',
  },
  {
    code: 'Mã SHIP0D',
    text: 'Miễn phí giao hàng nội thành.',
  },
];

const highlights = [
  'Nguyên liệu tươi sạch',
  'Quy trình chế biến chuẩn hoá',
  'Giao hàng nhanh chóng và đáng tin cậy',
  'Đội ngũ nhân viên thân thiện - chuyên nghiệp',
];

const stats = [
  { value: '25+', label: 'Nhân viên đang hoạt động' },
  { value: '1200+', label: 'Đơn hàng mỗi tuần' },
  { value: '15+', label: 'Chi nhánh liên kết' },
  { value: '50+', label: 'Món ăn trong hệ thống' },
];

export function LandingPage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [featuredMenu, setFeaturedMenu] = useState(fallbackFeaturedMenu);
  const [promoCodes, setPromoCodes] = useState(fallbackPromoCodes);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 4000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await deliveryApi.getFeaturedProducts();
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          const mapped = res.data.map((item: any) => ({
            title: item.name,
            description: item.description,
            price: `${item.basePrice.toLocaleString('vi-VN')}đ`,
            image: item.image,
          }));
          setFeaturedMenu(mapped);
        }
      } catch (error) {
        console.warn("⚠️ Không thể tải danh sách thực đơn nổi bật từ API, đang dùng dữ liệu dự phòng:", error);
      }
    };
    
    const fetchPromotions = async () => {
      try {
        const res = await deliveryApi.getActivePromotions("delivery");
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          const mapped = res.data.map((p: any) => ({
            code: `Mã ${p.code}`,
            text: p.description || p.title,
          }));
          if (mapped.length < 3) {
            const extra = fallbackPromoCodes.filter(f => !mapped.some((m: any) => m.code === f.code));
            setPromoCodes([...mapped, ...extra].slice(0, 3));
          } else {
            setPromoCodes(mapped.slice(0, 3));
          }
        }
      } catch (error) {
        console.warn("⚠️ Không thể tải danh sách khuyến mãi từ API, đang dùng dữ liệu dự phòng:", error);
      }
    };

    fetchFeatured();
    fetchPromotions();
  }, []);

  const goPrev = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const goNext = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  return (
    <div className="landing-page">
      <header className="landing-page__topbar">
        <div className="landing-page__container landing-page__nav-wrap">
          <a className="landing-page__logo" href="#home">
            <span className="landing-page__logo-text">VNL</span>
            <span className="landing-page__logo-badge">Fast Food</span>
          </a>

          <nav className="landing-page__main-nav">
            <a href="#home">Trang chủ</a>
            <a href="#menu">Thực đơn</a>
            <a href="#promotion">Khuyến mãi</a>
            <a href="#contact">Liên hệ</a>
          </nav>

          <div className="landing-page__nav-actions">
            <Link className="landing-page__btn landing-page__btn--dark" to="/staff/login">
              Hệ thống cửa hàng
            </Link>
            <Link className="landing-page__btn landing-page__btn--dark" to="/delivery">
              Giao hàng VNLDelivery
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="landing-page__hero" id="home">
          <div className="landing-page__hero-slider">
            {heroSlides.map((slide, index) => (
              <div
                key={slide.alt}
                className={
                  index === currentSlide
                    ? 'landing-page__slide landing-page__slide--active'
                    : 'landing-page__slide'
                }
              >
                <img src={slide.image} alt={slide.alt} />
              </div>
            ))}

            <button className="landing-page__slider-btn landing-page__slider-btn--prev" type="button" onClick={goPrev}>
              &#10094;
            </button>

            <button className="landing-page__slider-btn landing-page__slider-btn--next" type="button" onClick={goNext}>
              &#10095;
            </button>

            <div className="landing-page__slider-dots">
              {heroSlides.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`Slide ${index + 1}`}
                  className={
                    index === currentSlide
                      ? 'landing-page__dot landing-page__dot--active'
                      : 'landing-page__dot'
                  }
                  onClick={() => setCurrentSlide(index)}
                />
              ))}
            </div>
          </div>
        </section>

        <section className="landing-page__section landing-page__section--light" id="menu">
          <div className="landing-page__container">
            <div className="landing-page__section-head">
              <h2>Thực đơn nổi bật</h2>
            </div>

            <div className="landing-page__menu-grid">
              {featuredMenu.map((item) => (
                <article key={item.title} className="landing-page__food-card">
                  <img src={item.image} alt={item.title} />
                  <div className="landing-page__food-info">
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <div className="landing-page__food-row">
                      <span>{item.price}</span>
                      <Link to="/delivery">Đặt món</Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-page__section landing-page__section--orange" id="promotion">
          <div className="landing-page__container">
            <div className="landing-page__promo-banner">
              <div className="landing-page__promo-content">
                <p className="landing-page__eyebrow">Khuyến mãi hôm nay</p>
                <h2>Giảm đến 40% cho combo giờ vàng</h2>
                <p>
                  Áp dụng cho khách đặt qua VNL Delivery và khách hàng thành viên mới.
                </p>
                <Link to="/delivery" className="landing-page__btn landing-page__btn--primary">
                  Xem ưu đãi
                </Link>
              </div>

              <div className="landing-page__promo-boxes">
                {promoCodes.map((promo) => (
                  <div key={promo.code} className="landing-page__promo-box">
                    <strong>{promo.code}</strong>
                    <p>{promo.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="landing-page__section landing-page__section--light" id="delivery">
          <div className="landing-page__container">
            <div className="landing-page__delivery-grid">
              <div className="landing-page__delivery-text">
                <div className="landing-page__section-head landing-page__section-head--left">
                  <h2>VNL FastFood</h2>
                  <p>Mang đến trải nghiệm ẩm thực nhanh chóng, chất lượng và đáng tin cậy</p>
                </div>

                <ul className="landing-page__timeline">
                  {highlights.map((item, index) => (
                    <li key={item}>
                      <span>{index + 1}</span>
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="landing-page__about-actions">
                  <Link to="/delivery" className="landing-page__btn-order-now">
                    Đặt hàng ngay
                  </Link>
                </div>
              </div>

              <div className="landing-page__delivery-image-box">
                <img
                  src="/images/menu/Logo.png"
                  alt="Logo hoặc hình ảnh đại diện VNL FastFood"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="landing-page__section landing-page__section--orange landing-page__stats-section">
          <div className="landing-page__container">
            <div className="landing-page__stats-grid">
              {stats.map((item) => (
                <div key={item.label} className="landing-page__stat-item">
                  <h3>{item.value}</h3>
                  <p>{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-page__footer" id="contact">
        <div className="landing-page__container landing-page__footer-grid">
          <div>
            <h3>VNL Fast Food</h3>
            <p>Feast Your Senses, Fast and Fresh</p>
          </div>

          <div>
            <h4>Liên hệ</h4>
            <p>Email: support@vnlfood.vn</p>
            <p>Hotline: 1900 1234</p>
            <p>Địa chỉ: 123 Nguyễn Văn Linh, Đà Nẵng</p>
          </div>

          <div>
            <h4>Chức năng chính</h4>
            <p>Trang chủ</p>
            <p>Thực đơn</p>
            <p>Khuyến mãi</p>
            <p>Liên hệ</p>
          </div>
        </div>

        <div className="landing-page__footer-bottom">
          <p>© 2026 VNL Fast Food. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}