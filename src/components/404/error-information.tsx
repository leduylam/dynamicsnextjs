import Image from 'next/image';
import { IoHomeSharp } from 'react-icons/io5';
import Text from '@components/ui/text';
import Link from '@components/ui/link';
import { useTranslation } from 'next-i18next';
interface ErrorInformationProps {
  image?: string,
  title?: string,
  text?: string,
}
const ErrorInformation: React.FC<ErrorInformationProps> = ({ image, title, text }) => {
  const { t } = useTranslation('common');
  return (
    <div className="border-t border-b border-gray-300 text-center px-16 py-16 sm:py-20 lg:py-24 xl:py-32 flex items-center justify-center">
      <div>
        {image && (
          <Image
            src={image || '/default-image-path.jpg'}
            alt={title ?? ''}
            width={822}
            height={492}
          />)
        }
        <Text variant="mediumHeading">{title}</Text>
        <p className="text-sm md:text-base leading-7 pt-2 md:pt-3.5 pb-7 md:pb-9">
          {text}
        </p>
        <Link
          href="/"
          className="text-[13px] md:text-sm lg:text-base leading-4 inline-flex items-center cursor-pointer transition ease-in-out duration-300 bg-heading text-white px-4 md:px-6  py-2.5 lg:py-3 hover:text-white hover:bg-gray-600 hover:shadow-cart rounded-lg"
        >
          <IoHomeSharp />
          <span className=" ltr:pl-1.5 rtl:pr-1.5 ">{t('button-go-home')}</span>
        </Link>
      </div>
    </div>
  );
};

export default ErrorInformation;
