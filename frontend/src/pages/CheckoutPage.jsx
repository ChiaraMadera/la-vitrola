import { Fragment, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { useStore } from "../context/StoreContext";
import "../styles/receipt-print.css";
import { validateCoupon } from "../services/api";
import { usePageMeta } from "../hooks/usePageMeta";
import {
  calculateCheckoutTotals,
  formatPrice,
  FREE_SHIPPING_THRESHOLD,
  PAYMENT_OPTIONS,
  PICKUP_ADDRESS,
  SHIPPING_OPTIONS
} from "../utils/formatters";

const STEP_ORDER = ["shipping", "payment", "confirm", "receipt"];

const STEP_LABELS = [
  { key: "shipping", label: "2. Envío" },
  { key: "payment", label: "3. Pago" },
  { key: "confirm", label: "4. Confirmar" },
  { key: "receipt", label: "5. Comprobante" }
];

export function CheckoutPage() {
  const { enrichedCart, completeOrder, dataSource } = useStore();
  const { items, totalAmount: subtotal } = enrichedCart;

  const [step, setStep] = useState("shipping");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const stepHeadingRef = useRef(null);

  const [form, setForm] = useState({
    buyerName: "",
    buyerEmail: "",
    shippingMethod: "domicilio",
    address: "",
    city: "",
    zip: "",
    paymentMethod: "tarjeta",
    cardHolder: "",
    cardNumber: "",
    cardExpiry: "",
    cardCvv: "",
    installments: "1"
  });

  usePageMeta({
    title: "Confirmar Compra — La Vitrola",
    description: "Completá tus datos de envío y pago para confirmar tu pedido en La Vitrola.",
    noindex: true
  });

  const totals = useMemo(
    () =>
      calculateCheckoutTotals({
        subtotal,
        shippingMethod: form.shippingMethod,
        paymentMethod: form.paymentMethod,
        installments: form.installments,
        couponDiscount: appliedCoupon?.discountAmount || 0
      }),
    [subtotal, form.shippingMethod, form.paymentMethod, form.installments, appliedCoupon]
  );

  async function handleApplyCoupon(event) {
    event.preventDefault();
    if (validatingCoupon) return;

    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError("Ingresá un código de cupón.");
      return;
    }

    setValidatingCoupon(true);
    setCouponError("");
    try {
      const validated = await validateCoupon({ source: dataSource, code, subtotal });
      setAppliedCoupon(validated);
      setCouponInput(validated.code);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err?.message || "No se pudo validar el cupón.");
    } finally {
      setValidatingCoupon(false);
    }
  }

  function handleRemoveCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError("");
  }

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  }

  function goToStep(nextStep) {
    setError("");
    setStep(nextStep);
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    requestAnimationFrame(() => {
      stepHeadingRef.current?.focus({ preventScroll: true });
    });
  }

  function getPaymentSummaryText() {
    if (totals.payment.id === "tarjeta") {
      const digits = form.cardNumber.replace(/\D/g, "");
      const last4 = digits.slice(-4) || "••••";
      const cuotasText =
        totals.cuotas > 1
          ? `${totals.cuotas} cuotas sin interés de ${formatPrice(totals.installmentAmount)}`
          : "1 pago sin interés";
      return `Tarjeta terminada en ${last4} · ${cuotasText}`;
    }
    return "Transferencia bancaria (10% OFF)";
  }

  function formatCardNumber(rawValue) {
    const digits = rawValue.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
  }

  function formatCardExpiry(rawValue) {
    const digits = rawValue.replace(/\D/g, "").slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }

  function formatCardCvv(rawValue) {
    return rawValue.replace(/\D/g, "").slice(0, 4);
  }

  function isValidCardExpiry(expiry) {
    const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(expiry.trim());
    if (!match) return false;
    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    return year > currentYear || (year === currentYear && month >= currentMonth);
  }

  function isValidEmail(email) {
    if (!email || email.includes(" ") || email.includes("\t") || email.includes("\n")) {
      return false;
    }
    const atIndex = email.indexOf("@");
    if (atIndex <= 0 || atIndex !== email.lastIndexOf("@")) return false;
    const domain = email.slice(atIndex + 1);
    const dotIndex = domain.lastIndexOf(".");
    if (dotIndex <= 0 || dotIndex === domain.length - 1) return false;
    const tld = domain.slice(dotIndex + 1);
    return tld.length >= 2 && !domain.includes("..");
  }

  function handleShippingSubmit(event) {
    event.preventDefault();

    const name = form.buyerName.trim();
    const email = form.buyerEmail.trim();

    if (name.length < 2) {
      setError("Ingresá tu nombre y apellido para continuar.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Ingresá un email válido para enviarte el comprobante.");
      return;
    }
    if (totals.shipping.needsAddress) {
      if (!form.address.trim() || !form.city.trim() || !form.zip.trim()) {
        setError("Completá calle, ciudad y código postal para el envío a domicilio.");
        return;
      }
      if (form.zip.trim().length < 4) {
        setError("Ingresá un código postal válido (al menos 4 caracteres).");
        return;
      }
    }

    if (!form.cardHolder.trim()) {
      setForm((prev) => ({ ...prev, cardHolder: name }));
    }

    goToStep("payment");
  }

  function handlePaymentSubmit(event) {
    event.preventDefault();

    if (form.paymentMethod === "tarjeta") {
      const holder = (form.cardHolder || form.buyerName).trim();
      const digits = form.cardNumber.replace(/\D/g, "");
      const expiry = form.cardExpiry.trim();
      const cvv = form.cardCvv.replace(/\D/g, "");

      if (holder.length < 2) {
        setError("Ingresá el nombre del titular tal como figura en la tarjeta.");
        return;
      }
      if (digits.length !== 16) {
        setError("El número de tarjeta debe tener exactamente 16 dígitos.");
        return;
      }
      if (!isValidCardExpiry(expiry)) {
        setError("Ingresá un vencimiento válido (MM/AA) y que la tarjeta no esté vencida.");
        return;
      }
      if (cvv.length < 3 || cvv.length > 4) {
        setError("El código de seguridad debe tener 3 o 4 dígitos.");
        return;
      }
    }

    goToStep("confirm");
  }

  async function handleConfirmOrder() {
    if (submitting || items.length === 0) return;

    setSubmitting(true);
    setError("");

    const formattedAddress = totals.shipping.needsAddress
      ? `${form.address.trim()}, ${form.city.trim()} (CP ${form.zip.trim()})`
      : PICKUP_ADDRESS;

    const apiPayload = {
      customer: form.buyerName.trim() || "Cliente La Vitrola",
      email: form.buyerEmail.trim(),
      shipping_method: totals.shipping.label,
      address: formattedAddress,
      payment_method: totals.payment.label,
      coupon_code: appliedCoupon?.code || null,
      shipping_cost: totals.shippingCost,
      items: items.map(({ product, cantidad }) => ({
        productId: product.id,
        quantity: cantidad
      }))
    };

    const receiptDraft = {
      cliente: apiPayload.customer,
      email: apiPayload.email,
      envio: totals.shipping.label,
      direccion: formattedAddress,
      pago: getPaymentSummaryText(),
      metodo_pago_id: totals.payment.id,
      cupon: appliedCoupon?.code || null,
      subtotal: totals.subtotal,
      descuento: totals.discount,
      costo_envio: totals.shippingCost,
      total: totals.total,
      items: items.map(({ product, cantidad }) => ({
        producto_id: product.id,
        nombre: product.nombre,
        artista: product.artista,
        cantidad,
        precio_unitario: product.precio,
        subtotal: product.precio * cantidad
      }))
    };

    try {
      const order = await completeOrder({ apiPayload, receiptDraft });
      setConfirmedOrder(order);
      goToStep("receipt");
    } catch (err) {
      setError(err?.message || "No se pudo confirmar tu compra. Intentá nuevamente.");
    } finally {
      setSubmitting(false);
    }
  }

  const activeStepIdx = STEP_ORDER.indexOf(step);

  return (
    <>
      <section className="page-header">
        <div className="container">
          <nav className="breadcrumb" aria-label="Ruta">
            <Link to="/">Inicio</Link>
            <span aria-hidden="true">/</span>
            <Link to="/carrito">Carrito</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Confirmación</span>
          </nav>

          <div className="page-header-row">
            <h1 className="section-title">Resumen y confirmación</h1>
            <Link to="/carrito" className="btn btn-outline btn-sm">
              ← Volver al carrito
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="steps-bar" aria-label="Pasos de compra">
            <span className="step-pill done">1. Carrito</span>
            {STEP_LABELS.map((item, idx) => {
              const statusClass =
                idx < activeStepIdx ? " done" : idx === activeStepIdx ? " active" : "";
              return (
                <Fragment key={item.key}>
                  <span aria-hidden="true">→</span>
                  <span
                    className={`step-pill${statusClass}`}
                    aria-current={idx === activeStepIdx ? "step" : undefined}
                  >
                    {item.label}
                  </span>
                </Fragment>
              );
            })}
          </div>

          {dataSource === "local" && step !== "receipt" ? (
            <div className="checkout-demo-banner" role="note">
              <strong>Modo demo (portfolio):</strong> el carrito, stock y pagos son simulados en tu
              navegador. No se realizan cobros reales; podés usar datos ficticios para probar todo
              el flujo.
            </div>
          ) : null}

          {step === "receipt" && confirmedOrder ? (
            <div className="receipt-card" id="comprobante-compra">
              <div className="receipt-print-brand" aria-hidden="true">
                <img src="/imagenes/Logo.png" alt="La Vitrola" className="receipt-print-logo" />
                <span>Comprobante de compra · Tienda virtual de vinilos</span>
              </div>

              <div className="receipt-header">
                <div className="receipt-check" aria-hidden="true">
                  ✓
                </div>
                <h2>¡Compra confirmada en La Vitrola!</h2>
                <p className="receipt-subtitle">
                  Gracias, <strong>{confirmedOrder.cliente}</strong>. Registramos tu pedido.
                </p>
                <div className="receipt-meta">
                  <span>
                    ORDEN: <strong>#{confirmedOrder.codigo}</strong>
                  </span>
                  <span>
                    FECHA: <strong>{confirmedOrder.fecha}</strong>
                  </span>
                </div>
              </div>

              <div className="receipt-details-grid">
                <div>
                  <span className="receipt-detail-label">Medio de envío</span>
                  <strong>{confirmedOrder.envio}</strong>
                  <div>{confirmedOrder.direccion}</div>
                </div>
                <div>
                  <span className="receipt-detail-label">Método de pago</span>
                  <strong>{confirmedOrder.pago}</strong>
                  <div>{confirmedOrder.email}</div>
                </div>
              </div>

              {confirmedOrder.metodo_pago_id === "transferencia" ? (
                <div className="receipt-transfer-note" role="note">
                  <strong>Importante para asegurar tu compra:</strong> tenés hasta{" "}
                  <strong>10 minutos</strong> para transferir al alias{" "}
                  <span className="mono">LA.VITROLA.VINILOS</span> y enviar el comprobante por
                  correo a <span className="mono">pagos@lavitrola.com.ar</span> indicando la orden{" "}
                  <strong>#{confirmedOrder.codigo}</strong>.
                </div>
              ) : null}

              <div>
                {confirmedOrder.items.map((item) => (
                  <div key={item.producto_id} className="checkout-line">
                    <div>
                      <strong>{item.nombre}</strong>
                      <div className="mono checkout-line-meta">
                        {item.artista} · {item.cantidad} x {formatPrice(item.precio_unitario)}
                      </div>
                    </div>
                    <strong className="tabular-nums">{formatPrice(item.subtotal)}</strong>
                  </div>
                ))}
              </div>

              {confirmedOrder.descuento > 0 ? (
                <div className="checkout-line">
                  <span>
                    Descuento aplicado
                    {confirmedOrder.cupon ? ` (Cupón ${confirmedOrder.cupon})` : ""}
                  </span>
                  <strong className="tabular-nums">−{formatPrice(confirmedOrder.descuento)}</strong>
                </div>
              ) : null}

              <div className="checkout-line">
                <span>Costo de envío</span>
                <strong className="tabular-nums">
                  {confirmedOrder.costo_envio === 0
                    ? "Gratis"
                    : formatPrice(confirmedOrder.costo_envio)}
                </strong>
              </div>

              <div className="receipt-total-bar">
                <span>Total abonado</span>
                <span className="tabular-nums">{formatPrice(confirmedOrder.total)}</span>
              </div>

              <div className="receipt-print-footer" aria-hidden="true">
                Gracias por elegir La Vitrola · Conservá este comprobante como constancia de tu
                pedido.
              </div>

              <div className="receipt-actions">
                <button
                  type="button"
                  className="btn btn-accent"
                  onClick={() => window.print()}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="6 9 6 2 18 2 18 9" />
                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                    <rect x="6" y="14" width="12" height="8" />
                  </svg>
                  Imprimir / Descargar PDF
                </button>
                <Link
                  to={`/pedidos?code=${encodeURIComponent(confirmedOrder.codigo)}`}
                  className="btn btn-outline"
                >
                  Ver en Mis pedidos
                </Link>
                <Link to="/catalogo" className="btn btn-primary">
                  Volver al catálogo
                </Link>
                <Link to="/" className="btn btn-outline">
                  Ir al inicio
                </Link>
              </div>
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              title="No hay vinilos pendientes de confirmación"
              description="Agregá discos a tu carrito antes de pasar por el resumen de compra."
              action={
                <Link to="/catalogo" className="btn btn-primary">
                  Ir al catálogo
                </Link>
              }
            />
          ) : (
            <div className="checkout-layout">
              {step === "shipping" ? (
                <section className="checkout-box">
                  <h2 ref={stepHeadingRef} tabIndex={-1}>
                    Datos de contacto y medio de envío
                  </h2>
                  {error ? (
                    <div id="checkout-shipping-error" className="checkout-error" role="alert">
                      {error}
                    </div>
                  ) : null}

                  <form className="checkout-form" onSubmit={handleShippingSubmit} noValidate>
                    <fieldset className="checkout-fieldset">
                      <legend className="checkout-legend">Tus datos</legend>
                      <div className="checkout-fields-grid">
                        <div className="field-group">
                          <label className="field-label" htmlFor="buyer-name">
                            Nombre y apellido *
                          </label>
                          <input
                            type="text"
                            id="buyer-name"
                            name="buyerName"
                            autoComplete="name"
                            className="field-input"
                            aria-invalid={error ? "true" : undefined}
                            aria-describedby={error ? "checkout-shipping-error" : undefined}
                            value={form.buyerName}
                            onChange={(e) => updateField("buyerName", e.target.value)}
                            placeholder="Ej. Sofía Martínez"
                            required
                          />
                        </div>
                        <div className="field-group">
                          <label className="field-label" htmlFor="buyer-email">
                            Email *
                          </label>
                          <input
                            type="email"
                            id="buyer-email"
                            name="buyerEmail"
                            autoComplete="email"
                            autoCapitalize="none"
                            spellCheck={false}
                            className="field-input"
                            aria-invalid={error ? "true" : undefined}
                            aria-describedby={error ? "checkout-shipping-error" : undefined}
                            value={form.buyerEmail}
                            onChange={(e) => updateField("buyerEmail", e.target.value)}
                            placeholder="sofia@ejemplo.com"
                            required
                          />
                        </div>
                      </div>
                    </fieldset>

                    <fieldset className="checkout-fieldset">
                      <legend className="checkout-legend">Elegí cómo recibir tu pedido</legend>
                      <div className="choice-list">
                        {SHIPPING_OPTIONS.map((opt) => {
                          const selected = form.shippingMethod === opt.id;
                          const effectiveCost =
                            opt.freeAboveThreshold && subtotal >= FREE_SHIPPING_THRESHOLD
                              ? 0
                              : opt.cost;

                          return (
                            <label
                              key={opt.id}
                              className={`choice-card${selected ? " is-selected" : ""}`}
                            >
                              <span className="choice-card-main">
                                <input
                                  type="radio"
                                  name="shipping-method"
                                  value={opt.id}
                                  className="choice-radio"
                                  checked={selected}
                                  onChange={(e) => updateField("shippingMethod", e.target.value)}
                                />
                                <span>
                                  <span className="choice-title">{opt.label}</span>
                                  <span className="choice-desc">{opt.desc}</span>
                                </span>
                              </span>
                              <span
                                className={`choice-meta tabular-nums${
                                  effectiveCost === 0 ? " choice-meta-highlight" : ""
                                }`}
                              >
                                {effectiveCost === 0 ? "Gratis" : formatPrice(effectiveCost)}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    {totals.shipping.needsAddress ? (
                      <fieldset className="checkout-address-panel checkout-fieldset">
                        <legend className="checkout-legend">Dirección de entrega</legend>
                        <div className="checkout-fields-grid">
                          <div className="field-group checkout-field-full">
                            <label className="field-label" htmlFor="shipping-address">
                              Calle, altura y piso/depto *
                            </label>
                            <input
                              type="text"
                              id="shipping-address"
                              name="address"
                              autoComplete="street-address"
                              className="field-input"
                              value={form.address}
                              onChange={(e) => updateField("address", e.target.value)}
                              placeholder="Ej. Av. Corrientes 1240, 4° B"
                              required
                            />
                          </div>
                          <div className="field-group">
                            <label className="field-label" htmlFor="shipping-city">
                              Ciudad y provincia *
                            </label>
                            <input
                              type="text"
                              id="shipping-city"
                              name="city"
                              autoComplete="address-level2"
                              className="field-input"
                              value={form.city}
                              onChange={(e) => updateField("city", e.target.value)}
                              placeholder="Ej. CABA, Buenos Aires"
                              required
                            />
                          </div>
                          <div className="field-group">
                            <label className="field-label" htmlFor="shipping-zip">
                              Código postal *
                            </label>
                            <input
                              type="text"
                              id="shipping-zip"
                              name="zip"
                              autoComplete="postal-code"
                              className="field-input"
                              value={form.zip}
                              onChange={(e) => updateField("zip", e.target.value)}
                              placeholder="Ej. C1043"
                              required
                            />
                          </div>
                        </div>
                      </fieldset>
                    ) : (
                      <div className="checkout-address-panel">
                        <p className="checkout-payment-note">
                          <strong>Punto de retiro La Vitrola:</strong> te avisamos por email en
                          cuanto tu pedido esté embalado y listo para retirar presentando tu nombre
                          y número de orden.
                        </p>
                      </div>
                    )}

                    <div className="checkout-step-actions">
                      <Link to="/carrito" className="btn btn-outline btn-sm">
                        ← Volver al carrito
                      </Link>
                      <button type="submit" className="btn btn-primary">
                        Continuar al pago →
                      </button>
                    </div>
                  </form>
                </section>
              ) : null}

              {step === "payment" ? (
                <section className="checkout-box">
                  <h2 ref={stepHeadingRef} tabIndex={-1}>
                    Elegí tu método de pago
                  </h2>
                  {error ? (
                    <div className="checkout-error" role="alert">
                      {error}
                    </div>
                  ) : null}

                  <form className="checkout-form" onSubmit={handlePaymentSubmit} noValidate>
                    <fieldset className="checkout-fieldset">
                      <legend className="checkout-legend">Opciones disponibles</legend>
                      <div className="choice-list">
                        {PAYMENT_OPTIONS.map((opt) => {
                          const selected = form.paymentMethod === opt.id;
                          return (
                            <label
                              key={opt.id}
                              className={`choice-card${selected ? " is-selected" : ""}`}
                            >
                              <span className="choice-card-main">
                                <input
                                  type="radio"
                                  name="payment-method"
                                  value={opt.id}
                                  className="choice-radio"
                                  checked={selected}
                                  onChange={(e) => updateField("paymentMethod", e.target.value)}
                                />
                                <span>
                                  <span className="choice-title">{opt.label}</span>
                                  <span className="choice-desc">{opt.desc}</span>
                                </span>
                              </span>
                              <span
                                className={`choice-meta${
                                  opt.discountRate > 0 ? " choice-meta-highlight" : ""
                                }`}
                              >
                                {opt.badge}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    {form.paymentMethod === "tarjeta" ? (
                      <fieldset className="checkout-payment-panel checkout-fieldset">
                        <legend className="checkout-legend">Datos de la tarjeta</legend>
                        <div className="checkout-fields-grid">
                          <div className="field-group checkout-field-full">
                            <label className="field-label" htmlFor="card-holder">
                              Titular de la tarjeta *
                            </label>
                            <input
                              type="text"
                              id="card-holder"
                              name="cardHolder"
                              autoComplete="cc-name"
                              className="field-input"
                              value={form.cardHolder}
                              onChange={(e) => updateField("cardHolder", e.target.value)}
                              placeholder="Nombre como figura en la tarjeta"
                              required
                            />
                          </div>
                          <div className="field-group checkout-field-full">
                            <label className="field-label" htmlFor="card-number">
                              Número de tarjeta *
                            </label>
                            <input
                              type="text"
                              id="card-number"
                              className="field-input"
                              inputMode="numeric"
                              autoComplete="cc-number"
                              maxLength={19}
                              value={form.cardNumber}
                              onChange={(e) =>
                                updateField("cardNumber", formatCardNumber(e.target.value))
                              }
                              placeholder="4540 0000 0000 4242"
                              required
                            />
                          </div>
                          <div className="field-group">
                            <label className="field-label" htmlFor="card-expiry">
                              Vencimiento (MM/AA) *
                            </label>
                            <input
                              type="text"
                              id="card-expiry"
                              className="field-input"
                              inputMode="numeric"
                              autoComplete="cc-exp"
                              maxLength={5}
                              value={form.cardExpiry}
                              onChange={(e) =>
                                updateField("cardExpiry", formatCardExpiry(e.target.value))
                              }
                              placeholder="08/29"
                              required
                            />
                          </div>
                          <div className="field-group">
                            <label className="field-label" htmlFor="card-cvv">
                              Código de seguridad *
                            </label>
                            <input
                              type="password"
                              id="card-cvv"
                              className="field-input"
                              inputMode="numeric"
                              autoComplete="cc-csc"
                              maxLength={4}
                              value={form.cardCvv}
                              onChange={(e) =>
                                updateField("cardCvv", formatCardCvv(e.target.value))
                              }
                              placeholder="123"
                              required
                            />
                          </div>
                          <div className="field-group checkout-field-full">
                            <label className="field-label" htmlFor="card-installments">
                              Cuotas
                            </label>
                            <select
                              id="card-installments"
                              className="field-select"
                              value={form.installments}
                              onChange={(e) => updateField("installments", e.target.value)}
                            >
                              <option value="1">
                                1 pago sin interés de {formatPrice(totals.total)}
                              </option>
                              <option value="3">
                                3 cuotas sin interés de {formatPrice(Math.round(totals.total / 3))}
                              </option>
                            </select>
                          </div>
                        </div>
                      </fieldset>
                    ) : (
                      <div className="checkout-payment-panel">
                        <p className="checkout-payment-note">
                          <strong>Alias bancario:</strong>{" "}
                          <span className="mono">LA.VITROLA.VINILOS</span>
                          <br />
                          Aplicamos un <strong>10% de descuento</strong> automáticamente sobre el
                          subtotal de tus vinilos. Una vez confirmada la compra, tenés hasta{" "}
                          <strong>10 minutos</strong> para realizar la transferencia y enviar el
                          comprobante por correo a{" "}
                          <span className="mono">pagos@lavitrola.com.ar</span> indicando tu número
                          de orden para asegurar tu compra.
                        </p>
                      </div>
                    )}

                    <div className="checkout-step-actions">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => goToStep("shipping")}
                      >
                        ← Volver a envío
                      </button>
                      <button type="submit" className="btn btn-primary">
                        Revisar y confirmar →
                      </button>
                    </div>
                  </form>
                </section>
              ) : null}

              {step === "confirm" ? (
                <section className="checkout-box">
                  <h2 ref={stepHeadingRef} tabIndex={-1}>
                    Revisá y confirmá tu compra
                  </h2>
                  {error ? (
                    <div className="checkout-error" role="alert">
                      {error}
                    </div>
                  ) : null}

                  <div className="review-grid">
                    <div className="review-block">
                      <div className="review-block-head">
                        <h3>Entrega</h3>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => goToStep("shipping")}
                        >
                          Editar
                        </button>
                      </div>
                      <p>
                        <strong>{form.buyerName}</strong> ({form.buyerEmail})
                      </p>
                      <p>{totals.shipping.label}</p>
                      <p>
                        {totals.shipping.needsAddress
                          ? `${form.address} · ${form.city} (CP ${form.zip})`
                          : PICKUP_ADDRESS}
                      </p>
                    </div>

                    <div className="review-block">
                      <div className="review-block-head">
                        <h3>Método de pago</h3>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => goToStep("payment")}
                        >
                          Editar
                        </button>
                      </div>
                      <p>
                        <strong>{totals.payment.label}</strong>
                      </p>
                      <p>{getPaymentSummaryText()}</p>
                    </div>
                  </div>

                  <div>
                    {items.map(({ product, cantidad }) => (
                      <div key={product.id} className="checkout-line">
                        <div className="checkout-line-left">
                          <img src={product.imagen_url} alt={product.nombre} />
                          <div>
                            <strong>{product.nombre}</strong>
                            <div className="mono checkout-line-meta">
                              {product.artista} · {cantidad} u. × {formatPrice(product.precio)}
                            </div>
                          </div>
                        </div>
                        <strong className="tabular-nums">
                          {formatPrice(product.precio * cantidad)}
                        </strong>
                      </div>
                    ))}
                  </div>

                  <div className="checkout-step-actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={submitting}
                      onClick={() => goToStep("payment")}
                    >
                      ← Volver a pago
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={submitting}
                      onClick={handleConfirmOrder}
                    >
                      {submitting ? "Confirmando compra..." : "Confirmar compra"}
                    </button>
                  </div>
                </section>
              ) : null}

              {/* Sidebar de resumen en vivo */}
              <aside className="summary-card" aria-label="Resumen del pedido">
                <h2>Resumen del pedido</h2>
                <div className="summary-mini-list">
                  {items.map(({ product, cantidad }) => (
                    <div key={product.id} className="summary-mini-item">
                      <span>
                        {cantidad}× {product.nombre}
                      </span>
                      <strong className="tabular-nums">
                        {formatPrice(product.precio * cantidad)}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="summary-row">
                  <span>Subtotal</span>
                  <strong className="tabular-nums">{formatPrice(totals.subtotal)}</strong>
                </div>

                <div className="summary-coupon-box">
                  {appliedCoupon ? (
                    <div className="summary-coupon-applied">
                      <span>
                        Cupón <strong className="mono">{appliedCoupon.code}</strong> aplicado
                      </span>
                      <button
                        type="button"
                        className="summary-coupon-remove"
                        onClick={handleRemoveCoupon}
                      >
                        Quitar
                      </button>
                    </div>
                  ) : (
                    <form className="summary-coupon-form" onSubmit={handleApplyCoupon} noValidate>
                      <label className="visually-hidden" htmlFor="checkout-coupon-input">
                        Código de cupón de descuento
                      </label>
                      <input
                        id="checkout-coupon-input"
                        type="text"
                        name="couponCode"
                        autoCapitalize="characters"
                        spellCheck={false}
                        className="summary-coupon-input"
                        aria-invalid={couponError ? "true" : undefined}
                        aria-describedby={couponError ? "checkout-coupon-error" : undefined}
                        placeholder="Cupón (ej. VINILO10)"
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value);
                          if (couponError) setCouponError("");
                        }}
                      />
                      <button
                        type="submit"
                        className="btn btn-accent btn-sm"
                        disabled={validatingCoupon}
                      >
                        {validatingCoupon ? "..." : "Aplicar"}
                      </button>
                    </form>
                  )}
                  {couponError ? (
                    <p id="checkout-coupon-error" className="summary-coupon-error" role="alert">
                      {couponError}
                    </p>
                  ) : null}
                </div>

                {totals.paymentDiscount > 0 ? (
                  <div className="summary-row summary-discount">
                    <span>Descuento Transferencia (10%)</span>
                    <strong className="tabular-nums">−{formatPrice(totals.paymentDiscount)}</strong>
                  </div>
                ) : null}

                {totals.couponDiscount > 0 && appliedCoupon ? (
                  <div className="summary-row summary-discount">
                    <span>Cupón {appliedCoupon.code}</span>
                    <strong className="tabular-nums">−{formatPrice(totals.couponDiscount)}</strong>
                  </div>
                ) : null}

                <div className="summary-row">
                  <span>{totals.shipping.id === "retiro" ? "Retiro en local" : "Envío"}</span>
                  <strong className="tabular-nums">
                    {totals.shippingCost === 0 ? "Gratis" : formatPrice(totals.shippingCost)}
                  </strong>
                </div>

                <div className="summary-total">
                  <span>Total</span>
                  <span className="tabular-nums">{formatPrice(totals.total)}</span>
                </div>

                {totals.cuotas > 1 ? (
                  <p className="summary-installment">
                    En {totals.cuotas} cuotas sin interés de{" "}
                    {formatPrice(totals.installmentAmount)}
                  </p>
                ) : null}

                <div className="summary-actions">
                  <Link to="/carrito" className="btn btn-ghost btn-sm">
                    ← Modificar carrito
                  </Link>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
