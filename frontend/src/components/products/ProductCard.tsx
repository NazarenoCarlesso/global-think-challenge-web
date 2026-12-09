"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Product } from "@/interfaces";
import { formatCurrency } from "@/utils";

interface ProductCardProps {
  product: Product;
  index: number;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
}

export const ProductCard = ({
  product,
  index,
  isFavorite,
  onToggleFavorite,
}: ProductCardProps) => (
  <motion.li
    className="card"
    variants={{
      hidden: { opacity: 0, y: 12 },
      visible: { opacity: 1, y: 0, transition: { duration: 0.28, ease: "easeOut" } },
    }}
  >
    <div className={`tile tile--${(index % 4) + 1}`}>
      {product.imagen && (
        <Image
          src={product.imagen}
          alt={product.titulo}
          width={200}
          height={200}
        />
      )}
      <span className="tile__tag">{product.categoria}</span>
    </div>
    <Link className="card__title" href={`/detail/${product.id}`}>
      {product.titulo}
    </Link>
    <p className="card__rating" aria-label={`Calificación ${product.rating} de 5`}>
      ⭐ {product.rating}
    </p>
    <p className="description">{product.descripcion}</p>
    <div className="card__row">
      <span className="card__price">{formatCurrency(product.precio)}</span>
      <motion.button
        onClick={() => onToggleFavorite(product.id)}
        className="fav-btn"
        type="button"
        aria-label={`${isFavorite ? "Quitar" : "Agregar"} ${product.titulo} ${isFavorite ? "de" : "a"} favoritos`}
        aria-pressed={isFavorite}
        whileTap={{ scale: 0.88 }}
      >
        <motion.svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill={isFavorite ? "currentColor" : "none"}
          initial={false}
          animate={isFavorite ? { scale: [1, 1.2, 1] } : { scale: 1 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
        >
          <path
            d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>
      </motion.button>
    </div>
  </motion.li>
);
