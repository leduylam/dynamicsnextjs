import { useMemo, useState } from 'react';
import { Swiper, type SwiperProps } from 'swiper/react';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { Navigation, Scrollbar, Pagination, Autoplay } from 'swiper/modules';
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io';
import { getDirection } from '@utils/get-direction';
import cn from 'classnames';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/autoplay';
import 'swiper/css/scrollbar';

type CarouselPropsType = {
  children: React.ReactNode;
  className?: string;
  buttonGroupClassName?: string;
  prevActivateId?: string;
  nextActivateId?: string;
  paginationFractionId?: string;
  prevButtonClasses?: string;
  nextButtonClasses?: string;
  buttonSize?: 'default' | 'small';
  paginationVariant?: 'default' | 'circle';
  paginationPosition?: 'center' | 'left' | 'right';
  loop?: boolean;
  centeredSlides?: boolean;
  breakpoints?: SwiperProps['breakpoints'];
  pagination?: SwiperProps['pagination'];
  navigation?: boolean | SwiperProps['navigation'];
  scrollbar?: SwiperProps['scrollbar'];
  autoplay?: SwiperProps['autoplay'];
  type?: 'rounded' | 'circle' | 'list';
  isFraction?: boolean;
};

const Carousel: React.FunctionComponent<CarouselPropsType> = ({
  children,
  className = '',
  buttonGroupClassName = '',
  prevActivateId = '',
  nextActivateId = '',
  paginationFractionId = '',
  prevButtonClasses = 'ltr:left-0 rtl:right-0',
  nextButtonClasses = 'ltr:right-0 rtl:left-0',
  buttonSize = 'default',
  paginationVariant = 'default',
  paginationPosition,
  breakpoints,
  loop = false,
  navigation = true,
  pagination = false,
  autoplay = false,
  type = 'circle',
  isFraction = false,
  ...props
}) => {
  const { locale } = useRouter();
  const { t } = useTranslation('common');
  const dir = getDirection(locale);
  // Callback ref → state: nút mount xong mới có phần tử thật để đưa cho Swiper
  // (đọc `ref.current` lúc render là lỗi luật refs, và lần render đầu luôn null).
  const [prevButton, setPrevButton] = useState<HTMLButtonElement | null>(null);
  const [nextButton, setNextButton] = useState<HTMLButtonElement | null>(null);
  // Nút theo id ⇒ selector; nút của chính carousel ⇒ phần tử từ callback ref.
  // Object theo useMemo để Swiper không coi là đổi tham số sau mỗi lần render.
  const navigationParams = useMemo(
    () =>
      navigation
        ? {
            prevEl: prevActivateId.length ? `#${prevActivateId}` : prevButton,
            nextEl: nextActivateId.length ? `#${nextActivateId}` : nextButton,
          }
        : {},
    [navigation, prevActivateId, nextActivateId, prevButton, nextButton],
  );
  const classPagination = paginationPosition ? `pagination-${paginationPosition}` : '';

  const nextButtonClassName = cn(
    'w-7 h-7 lg:w-8 lg:h-8 text-sm md:text-base lg:text-lg text-black flex items-center justify-center rounded bg-white absolute transition duration-250 hover:bg-gray-900 hover:text-white focus:outline-none transform ltr:shadow-navigation ltr:translate-x-1/2 rtl:shadow-navigationReverse rtl:-translate-x-1/2',
    {
      'rounded-full': type === 'circle',
      'lg:w-9 lg:h-9 xl:w-10 xl:h-10 3xl:w-12 3xl:h-12 text-sm md:text-base lg:text-xl 3xl:text-2xl': buttonSize === 'default',
      '!static': type === 'list',
    },
    nextButtonClasses
  );

  const prevButtonClassName = cn(
    'w-7 h-7 lg:w-8 lg:h-8 text-sm md:text-base lg:text-lg text-black flex items-center justify-center rounded bg-white absolute transition duration-250 hover:bg-gray-900 hover:text-white focus:outline-none transform ltr:shadow-navigation ltr:-translate-x-1/2 rtl:shadow-navigationReverse rtl:translate-x-1/2',
    {
      'rounded-full': type === 'circle',
      'lg:w-9 lg:h-9 xl:w-10 xl:h-10 3xl:w-12 3xl:h-12 text-sm md:text-base lg:text-xl 3xl:text-2xl': buttonSize === 'default',
      '!static': type === 'list',
    },
    prevButtonClasses
  );
  return (
    <div
      className={`carouselWrapper relative ${className} ${classPagination} ${paginationVariant === 'circle' ? 'dotsCircle' : ''} ${
        type === 'list' ? '!static' : ''
      }`}
    >
      <Swiper
        modules={[Navigation, Autoplay, Pagination, Scrollbar]}
        loop={loop}
        slidesPerView="auto"
        autoplay={autoplay}
        breakpoints={breakpoints}
        pagination={pagination}
        dir={dir}
        // key={dir}
        navigation={navigationParams}
        {...props}
      >
        {children}
      </Swiper>
      {(Boolean(navigation) || Boolean(isFraction)) && (
        <div
          className={cn(`flex items-center w-full absolute top-2/4 z-10 ${buttonGroupClassName}`, {
            '': type === 'list',
          })}
        >
          {prevActivateId.length > 0 ? (
            <button className={prevButtonClassName} id={prevActivateId} aria-label={t("text-previous")}>
              {dir === 'rtl' ? <IoIosArrowForward /> : <IoIosArrowBack />}
            </button>
          ) : (
            <button ref={setPrevButton} className={prevButtonClassName} aria-label={t("text-previous")}>
              {dir === 'rtl' ? <IoIosArrowForward /> : <IoIosArrowBack />}
            </button>
          )}

          {Boolean(isFraction) && <div className="text-xs sm:text-base text-center !w-[auto]" id={paginationFractionId} />}

          {nextActivateId.length > 0 ? (
            <button className={nextButtonClassName} id={nextActivateId} aria-label={t("text-next")}>
              {dir === 'rtl' ? <IoIosArrowBack /> : <IoIosArrowForward />}
            </button>
          ) : (
            <button ref={setNextButton} className={nextButtonClassName} aria-label={t("text-next")}>
              {dir === 'rtl' ? <IoIosArrowBack /> : <IoIosArrowForward />}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default Carousel;
