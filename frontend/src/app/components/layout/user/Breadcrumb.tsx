import Link from "next/link";
import { House, ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
    name: string;
    href: string;
}

interface BreadcrumbProps {
    items: BreadcrumbItem[];
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ items }) => {
    return (
        <nav className="text-sm font-medium text-gray-500 mb-1" aria-label="Breadcrumb">
            <ol className="list-none p-0 inline-flex items-center space-x-1">

                <li className="flex items-center">
                    <Link href="/" className="text-gray-500 hover:text-rose-300 p-1 rounded-full hover:bg-gray-100 transition duration-150" aria-label="Trang chủ">
                        <House className="w-4 h-4" />
                    </Link>
                    <ChevronRight className="flex-shrink-0 w-4 h-4 text-gray-400 mx-1" />
                </li>
                {items.map((item, index) => (
                    <li key={item.name} className="flex items-center">
                        {index < items.length - 1 ? (
                            <Link href={item.href} className="text-gray-500 hover:text-rose-300 transition duration-150">
                                {item.name}
                            </Link>
                        ) : (
                            <span className="text-dark-pink font-semibold truncate max-w-xs block">{item.name}</span>
                        )}
                        {index < items.length - 1 && (
                            <ChevronRight className="flex-shrink-0 w-4 h-4 text-gray-400 mx-1" />
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
};

export default Breadcrumb;