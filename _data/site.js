module.exports = {
  brandName: "Название студии",
  contacts: {
    phoneDisplay: "+70000000000",
    phoneHref: "tel:+70000000000",
    phoneDigits: "70000000000",
    email: "centre@sappodetailing.ru",
    oldPhonePatterns: {
      display: /\+7(?:\s|&nbsp;)*812(?:\s|&nbsp;|-)*507(?:\s|&nbsp;|-)*63(?:\s|&nbsp;|-)*18/g,
      hrefPlus: /\+78125076318/g,
      digits: /78125076318/g,
      landlineDigits: /88125076318/g
    }
  },
  contactBlock: {
    description: "Профессиональный детейлинг автомобиля",
    address: "Самара",
    hours: "Пн–Вс: 9:00 – 20:00",
    socials: [
      {
        label: "Instagram",
        href: "https://www.instagram.com/sappodetailing/",
        icon: "https://static.tildacdn.com/tild3662-3365-4237-b331-616662386337/_2.svg"
      },
      {
        label: "WhatsApp",
        href: "https://api.whatsapp.com/send/?phone=78125076318",
        icon: "https://static.tildacdn.com/tild6433-3938-4761-b663-313263626563/whatsapp_icon.svg"
      },
      {
        label: "Telegram",
        href: "https://t.me/sappodet",
        icon: "https://static.tildacdn.com/tild6563-3936-4530-a265-656563323937/Group_2.svg"
      },
      {
        label: "VK",
        href: "https://vk.com/sappo_official",
        icon: "https://static.tildacdn.com/tild3437-3230-4962-b539-633064613939/_1.svg"
      },
      {
        label: "YouTube",
        href: "https://www.youtube.com/c/SappoDetailing/videos",
        icon: "https://static.tildacdn.com/tild6264-6231-4438-a165-613439366263/_1.svg"
      }
    ]
  },
  footerLinks: {
    primary: [
      { label: "Услуги", href: "/vse-uslugi/" },
      { label: "Прайс-лист", href: "/price/" },
      { label: "Контакты", href: "/contact/" }
    ],
    legal: [
      { label: "Политика конфиденциальности", href: "#popup:politika (pk)" },
      { label: "Пользовательское соглашение", href: "#popup:soqlashenie" }
    ]
  },
  consultation: {
    titleHtml: "Остались<br>вопросы?",
    description:
      "Оставьте заявку, чтобы получить консультацию и оценку стоимости работ для вашего автомобиля. Менеджер свяжется с вами, поможет подобрать оптимальное решение и подробно ответит на все вопросы",
    namePlaceholder: "Имя",
    phonePlaceholder: "+7 (000) 000-00-00",
    consentHtml: 'Я даю согласие на обработку своих <a href="#popup:politika (pk)">персональных данных</a>',
    buttonText: "Получить консультацию",
    errorText: "Заполните обязательные поля"
  },
  home: {
    heroTitleHtml: "ДЕТЕЙЛИНГ ЦЕНТР<br>В САМАРЕ",
    heroTitleMobileHtml: "ДЕТЕЙЛИНГ ЦЕНТР <br> В САМАРЕ",
    servicesTitle: "УСЛУГИ:",
    servicesDescription: "Предлагаем вам широкий спектр по защите и уходу за вашим автомобилем",
    priceDescription: "Конкретные цены индивидуальны. Точную стоимость уточняйте у менеджера"
  },
  services: [
    {
      title: "Комплексы для новых авто",
      href: "/novoe-avto/",
      image: "https://static.tildacdn.com/tild3963-3337-4761-a665-656237363034/P1320486.png"
    },
    {
      title: "Антидождь",
      href: "/anti-rain/",
      image: "https://static.tildacdn.com/tild6339-3764-4461-b438-383730356463/DSC04833.png"
    },
    {
      title: "Детейлинг услуги",
      href: "/detailing-uslugi/",
      image: "https://static.tildacdn.com/tild3866-3036-4061-b732-313464306466/P1320649.png"
    },
    {
      title: "Покрытие для кузова",
      href: "/pokritite-kuzova/",
      image: "https://static.tildacdn.com/tild6435-3230-4264-a238-386439313430/DSC05826.png"
    },
    {
      title: "Полировка автомобиля",
      href: "/polirovka/",
      image: "https://static.tildacdn.com/tild3232-6265-4933-b161-353137306266/DSC05733.png"
    },
    {
      title: "Антигравийная пленка",
      href: "/okleyka-antigraviynoy-plenkoy/",
      image: "https://static.tildacdn.com/tild6336-6638-4139-a639-306532346539/DSC09708.jpg"
    },
    {
      title: "Реставрация кожи",
      href: "/restavratsiya-kozhi/",
      image: "https://static.tildacdn.com/tild6536-3830-4161-b766-613030663631/DSC09498.jpg"
    },
    {
      title: "Детейлинг комплексы",
      href: "/detailing-komplex/",
      image: "https://static.tildacdn.com/tild3138-3865-4363-a565-616361323365/P1320614_1_1_1.png"
    },
    {
      title: "Цветная пленка, стайлинг и винилография",
      href: "/okleyka-cvetnoy-plenkoy/",
      image: "https://static.tildacdn.com/tild3138-3865-4363-a565-616361323365/P1320614_1_1_1.png"
    },
    {
      title: "Детейлинг мотоциклов",
      href: "/detailing-mototsiklov/",
      image: "https://static.tildacdn.com/tild6234-6663-4634-a261-356136336134/_DSC7721_2-min.jpg"
    }
  ],
  reviews: {
    title: "Отзывы:",
    description: "Отзывы помогают нашей команде становиться лучше, чтобы продолжать радовать вас",
    items: [
      {
        name: "Алексей",
        car: "BMW X5",
        source: "twogis",
        text: "Обратился за комплексным детейлингом и защитой кузова. Машину приняли вовремя, подробно объяснили этапы работ и отдали в отличном состоянии."
      },
      {
        name: "Марина",
        car: "Mercedes-Benz GLC",
        source: "yandex",
        text: "Понравился спокойный сервис без навязчивости. Салон после чистки выглядит аккуратно, все детали обработаны бережно."
      },
      {
        name: "Дмитрий",
        car: "Audi Q7",
        source: "twogis",
        text: "Делал антигравийную пленку и полировку. Результат ровный, по срокам не подвели, менеджер всегда был на связи."
      },
      {
        name: "Ирина",
        car: "Porsche Macan",
        source: "yandex",
        text: "Очень внимательное отношение к автомобилю. После покрытия кузов стал заметно легче мыть, блеск сохранился даже после нескольких недель эксплуатации."
      }
    ]
  },
  pages: {
    servicesTitle: "Все услуги детейлинг-центра",
    priceTitle: "Цены на детейлинг автомобиля"
  },
  reviewSources: {
    twogis: {
      className: "twogis",
      labelHtml: "2&#1043;"
    },
    yandex: {
      className: "yandex",
      labelHtml: "&#1071;"
    }
  },
  qa: {
    quickPages: ["/", "/vse-uslugi/", "/price/", "/contact/"],
    keyPages: [
      {
        path: "/",
        requiredMarkup: ["sappo-brand-title", "sappo-services", "sappo-reviews", "sappo-contacts", "sappo-footer-links", "rec298927244"],
        forbiddenMarkup: ["sappo-site-brand", "rec401107176", "rec401316693", "rec401720455"]
      },
      {
        path: "/vse-uslugi/",
        requiredMarkup: ["sappo-brand-title", "sappo-consultation", "sappo-footer-links"],
        forbiddenMarkup: ["rec402920499", "rec403052199", "sappo-site-brand", "rec401107176", "rec401316693", "rec401720455"]
      },
      {
        path: "/price/",
        requiredMarkup: ["sappo-brand-title", "sappo-consultation", "sappo-footer-links"],
        forbiddenMarkup: ["rec1428602191", "sappo-site-brand", "rec401107176", "rec401316693", "rec401720455"]
      },
      {
        path: "/contact/",
        requiredMarkup: ["sappo-brand-title", "sappo-footer-links"],
        forbiddenMarkup: ["sappo-site-brand", "rec401107176", "rec401316693", "rec401720455"]
      }
    ],
    forbiddenEverywhere: [
      "Санкт-Петербург",
      "Санкт Петербург",
      "Бизнес-центр «Благодатный»",
      "Обучение детейлингу",
      "tildastatscript",
      "mc.yandex.ru",
      "VK-RTRG"
    ]
  },
  tildaRecords: {
    homeConsultDailyTextElement: "1604852356035",
    homeServicesRecord: "rec298128829",
    homeHeroLogoElement: "1617131527276",
    shieldLogoAssetFragment: "tild3562-6262-4661-b938-303563656166/photo.svg",
    serviceSearchRecords: ["rec402920499", "rec403052199"],
    priceSearchRecords: ["rec1428602191"],
    footerRecords: ["rec401107176", "rec401316693", "rec401720455"]
  }
};
