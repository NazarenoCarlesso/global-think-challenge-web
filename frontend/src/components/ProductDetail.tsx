"use client"
import Image from "next/image";
import { motion } from "motion/react";
import "./ProductDetail.css";
import { useRouter } from "next/navigation";
import { useProductsContext } from "@/hooks/useProductsContext";
import { Product } from "@/interfaces";
import { formatCurrency } from "@/utils";

interface ProductDetailProps {
  product: Product;
}

export const ProductDetail = ({ product }: ProductDetailProps) => {
  const { addToCart } = useProductsContext();
  const router = useRouter();

  return (
    <motion.div
      className="product-detail"
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.08 } },
      }}
    >
      <motion.section
        className="product-detail__media"
        variants={{
          hidden: { opacity: 0, y: 12 },
          visible: { opacity: 1, y: 0, transition: { duration: 0.32, ease: "easeOut" } },
        }}
      >
        <div className="product-detail__image">
          {product.imagen ? (
            <Image src={product.imagen} alt={product.titulo} width={600} height={600} />
          ) : (
            <div className="product-image-placeholder" role="img" aria-label={product.titulo} />
          )}
        </div>
        <div className="product-description">
          <h2>Descripción</h2>
          <p>{product.descripcion}</p>
        </div>
      </motion.section>
      <motion.aside
        className="product-summary"
        variants={{
          hidden: { opacity: 0, y: 12 },
          visible: { opacity: 1, y: 0, transition: { duration: 0.32, ease: "easeOut" } },
        }}
      >
        <div className="product-summary__heading">
          <span className="product-summary__eyebrow">{product.categoria}</span>
          <h1>{product.titulo}</h1>
          <div className="product-summary__rating">
            <span aria-hidden="true">{"★".repeat(Math.round(product.rating))}</span>
            <strong>{product.rating}</strong>
            <span className="product-summary__rating-label">Calificación sobre 5</span>
          </div>
        </div>
        <div className="product-summary__price">
          <span>Precio</span>
          <strong>{formatCurrency(product.precio)}</strong>
        </div>
        <div className="product-benefits">
          <section className="product-benefit">
            <span className="product-benefit__icon" aria-hidden="true">💳</span>
            <div>
              <h2>Medios de pago</h2>
              <p>Consultá las opciones disponibles para tu compra.</p>
              <details className="product-benefit__details">
                <summary className="product-benefit__detail">Ver los medios de pago</summary>
                <p className="product-benefit__extra">
                  Aceptamos tarjetas de crédito y débito (Visa, Mastercard, Amex), Mercado Pago y transferencia bancaria.
                </p>
              </details>
            </div>
          </section>
          <section className="product-benefit">
            <span className="product-benefit__icon" aria-hidden="true">📦</span>
            <div>
              <h2>Entrega</h2>
              <p className="product-benefit__highlight">Llega gratis hoy</p>
              <details className="product-benefit__details">
                <summary className="product-benefit__detail">Más formas de entrega</summary>
                <p className="product-benefit__extra">
                  Envío estándar sin cargo a todo el país en 24 a 72 hs hábiles, con seguimiento online.
                </p>
              </details>
            </div>
          </section>
          <section className="product-benefit">
            <span className="product-benefit__icon" aria-hidden="true">↩</span>
            <div>
              <h2>Devolución gratis</h2>
              <p>Tenés 30 días desde que lo recibís.</p>
              <details className="product-benefit__details">
                <summary className="product-benefit__detail">Conocer más</summary>
                <p className="product-benefit__extra">
                  Podés devolver el producto en su empaque original sin costo y recibir el reintegro completo.
                </p>
              </details>
            </div>
          </section>
        </div>
        <footer className="product-summary__actions">
          <motion.button
            className='purchase'
            onClick={() => addToCart(product)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.16 }}>
            Comprar
          </motion.button>
          <motion.button
            className='return'
            onClick={() => router.push('/')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.16 }}>
            Volver
          </motion.button>
        </footer>
      </motion.aside>
    </motion.div>
  )
}