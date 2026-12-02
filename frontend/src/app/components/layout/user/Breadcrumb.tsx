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
        <nav className="text-sm font-medium text-gray-500 mb-2 mt-6 w-full overflow-hidden" aria-label="Breadcrumb">
            <ol className="list-none p-0 flex items-center space-x-1 w-full overflow-hidden">

                <li className="flex items-center flex-shrink-0">
                    <Link href="/" className="text-gray-500 hover:text-rose-300 p-1 rounded-full hover:bg-gray-100 transition duration-150" aria-label="Trang chủ">
                        <House className="w-4 h-4" />
                    </Link>
                    <ChevronRight className="flex-shrink-0 w-4 h-4 text-gray-400 mx-1" />
                </li>
                {items.map((item, index) => {
                    const isLast = index === items.length - 1;
                    return (
                        <li key={item.name} className={`flex items-center ${isLast ? "min-w-0 flex-1" : "flex-shrink-0 whitespace-nowrap"}`}>
                            {!isLast ? (
                                <Link href={item.href} className="text-gray-500 hover:text-rose-300 transition duration-150 whitespace-nowrap">
                                    {item.name}
                                </Link>
                            ) : (
                                <span className="text-dark-pink font-semibold truncate max-w-full sm:max-w-xs md:max-w-md block">{item.name}</span>
                            )}
                            {!isLast && (
                                <ChevronRight className="flex-shrink-0 w-4 h-4 text-gray-400 mx-1" />
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
};

export default Breadcrumb;