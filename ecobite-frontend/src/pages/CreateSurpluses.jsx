import { useEffect, useState } from "react";
import DatePicker, { registerLocale } from "react-datepicker";
import { es } from "date-fns/locale/es";
import { format } from "date-fns";
import "react-datepicker/dist/react-datepicker.css";
import { createSurplus } from "../services/surplusService";
import { getRestaurants } from "../services/restaurantService";
import "./CreateSurpluses.css";

registerLocale("es", es);

const STORAGE_TYPES = ["AMBIENTE", "CALIENTE", "REFRIGERADO", "CONGELADO"];
const DISCOUNT_OPTIONS = [10, 20, 30];

function toIsoWithZeroSeconds(dateObj, timeObj) {
  const datePart = format(dateObj, "yyyy-MM-dd");
  const timePart = format(timeObj, "HH:mm");
  const offsetMinutes = -dateObj.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const absMinutes = Math.abs(offsetMinutes);
  const hh = String(Math.floor(absMinutes / 60)).padStart(2, "0");
  const mm = String(absMinutes % 60).padStart(2, "0");
  return `${datePart}T${timePart}:00${sign}${hh}:${mm}`;
}

function CreateSurpluses() {
  const [restaurants, setRestaurants] = useState([]);
  const [restaurantId, setRestaurantId] = useState("");
  const [name, setName] = useState("");
  const [foodType, setFoodType] = useState("");
  const [storageType, setStorageType] = useState("");
  const [preparedDate, setPreparedDate] = useState(null);
  const [preparedTime, setPreparedTime] = useState(null);
  const [expiresDate, setExpiresDate] = useState(null);
  const [expiresTime, setExpiresTime] = useState(null);
  const [quantityAvailable, setQuantityAvailable] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [discountPercentage, setDiscountPercentage] = useState("");
  const [date, setDate] = useState(null);
  const [pickupFrom, setPickupFrom] = useState(null);
  const [pickupUntil, setPickupUntil] = useState(null);
  const [imageUrlsText, setImageUrlsText] = useState("");

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const res = await getRestaurants();
        const list = Array.isArray(res)
          ? res
          : res?.data ?? res?.restaurants ?? [];
        setRestaurants(list);
      } catch (error) {
      }
    };

    fetchRestaurants();
  }, []);

  const validate = () => {
    const newErrors = {};

    if (!restaurantId.trim()) newErrors.restaurantId = "Campo obligatorio";
    if (!name.trim()) newErrors.name = "Campo obligatorio";
    if (!storageType) newErrors.storageType = "Campo obligatorio";
    if (!expiresDate || !expiresTime) {
      newErrors.expiresAt = "Fecha y hora de vencimiento obligatorias";
    }
    if (!quantityAvailable || Number(quantityAvailable) < 1) {
      newErrors.quantityAvailable = "Campo obligatorio (mínimo 1)";
    }
    if (!weightKg || Number(weightKg) <= 0) {
      newErrors.weightKg = "Campo obligatorio (mayor a 0)";
    }
    if (!originalPrice || Number(originalPrice) <= 0) {
      newErrors.originalPrice = "Campo obligatorio (mayor a 0)";
    }
    if (!discountPercentage) {
      newErrors.discountPercentage = "Campo obligatorio";
    }
    if (!date) newErrors.date = "Campo obligatorio";
    if (!pickupFrom) newErrors.pickupFrom = "Campo obligatorio";
    if (!pickupUntil) newErrors.pickupUntil = "Campo obligatorio";

    if (pickupFrom && pickupUntil) {
      const fromStr = format(pickupFrom, "HH:mm");
      const untilStr = format(pickupUntil, "HH:mm");
      if (fromStr >= untilStr) {
        newErrors.pickupUntil = "Debe ser posterior a la hora de inicio";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });

    if (!validate()) return;

    const imageUrls = imageUrlsText
      .split(",")
      .map((url) => url.trim())
      .filter(Boolean);

    const payload = {
      restaurantId: restaurantId.trim(),
      name: name.trim(),
      storageType,
      expiresAt: toIsoWithZeroSeconds(expiresDate, expiresTime),
      quantityAvailable: Number(quantityAvailable),
      weightKg: Number(weightKg),
      originalPrice: Number(originalPrice),
      discountPercentage: Number(discountPercentage),
      date: format(date, "yyyy-MM-dd"),
      pickupFrom: format(pickupFrom, "HH:mm"),
      pickupUntil: format(pickupUntil, "HH:mm"),
      imageUrls,
    };

    if (foodType.trim()) {
      payload.foodType = foodType.trim();
    }

    if (preparedDate && preparedTime) {
      payload.preparedAt = toIsoWithZeroSeconds(preparedDate, preparedTime);
    }

    setSubmitting(true);
    try {
      await createSurplus(payload);
      setRestaurantId("");
      setName("");
      setFoodType("");
      setStorageType("");
      setPreparedDate(null);
      setPreparedTime(null);
      setExpiresDate(null);
      setExpiresTime(null);
      setQuantityAvailable("");
      setWeightKg("");
      setOriginalPrice("");
      setDiscountPercentage("");
      setDate(null);
      setPickupFrom(null);
      setPickupUntil(null);
      setImageUrlsText("");
      setErrors({});
      setFeedback({
        type: "success",
        message: "Excedente creado correctamente.",
      });
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        "Error al crear el excedente. Revisa los datos.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="create-surpluses">
      <div className="create-surpluses__card">
        <h1 className="create-surpluses__title">Crear Excedente</h1>
        <p className="create-surpluses__subtitle">
          Los campos marcados con <span className="required-mark">*</span> son
          obligatorios.
        </p>

        {feedback.message && (
          <div
            className={`create-surpluses__alert create-surpluses__alert--${feedback.type}`}
          >
            {feedback.message}
          </div>
        )}

        <form className="create-surpluses__form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="restaurantId">
              Id Restaurant <span className="required-mark">*</span>
            </label>
            <select
              id="restaurantId"
              value={restaurantId}
              onChange={(e) => setRestaurantId(e.target.value)}
            >
              <option value="">Seleccionar restaurante...</option>
              {restaurants.map((restaurant) => (
                <option key={restaurant.id} value={restaurant.id}>
                  {restaurant.id} - {restaurant.name}
                </option>
              ))}
            </select>
            <input type="hidden" name="restaurantId" value={restaurantId} />
            {errors.restaurantId && (
              <span className="form-error">{errors.restaurantId}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="name">
              Nombre <span className="required-mark">*</span>
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Vianda de pollo con arroz"
              maxLength={150}
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="foodType">Tipo de Comida (opcional)</label>
              <input
                id="foodType"
                type="text"
                value={foodType}
                onChange={(e) => setFoodType(e.target.value)}
                placeholder="Ej. Plato principal"
                maxLength={30}
              />
            </div>

            <div className="form-group">
              <label htmlFor="storageType">
                Tipo de Almacenamiento <span className="required-mark">*</span>
              </label>
              <select
                id="storageType"
                value={storageType}
                onChange={(e) => setStorageType(e.target.value)}
              >
                <option value="">Seleccionar...</option>
                {STORAGE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.storageType && (
                <span className="form-error">{errors.storageType}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>
                Fecha <span className="required-mark">*</span>
              </label>
              <DatePicker
                selected={date}
                onChange={(val) => setDate(val)}
                locale="es"
                dateFormat="yyyy-MM-dd"
                placeholderText="YYYY-MM-DD"
                className="datepicker-input"
              />
              {errors.date && <span className="form-error">{errors.date}</span>}
            </div>

            <div className="form-group">
              <label>
                Hora de Recogida (Desde) <span className="required-mark">*</span>
              </label>
              <DatePicker
                selected={pickupFrom}
                onChange={(val) => setPickupFrom(val)}
                locale="es"
                showTimeSelect
                showTimeSelectOnly
                timeIntervals={15}
                timeCaption="Hora"
                dateFormat="HH:mm"
                timeFormat="HH:mm"
                placeholderText="HH:mm"
                className="datepicker-input"
              />
              {errors.pickupFrom && (
                <span className="form-error">{errors.pickupFrom}</span>
              )}
            </div>

            <div className="form-group">
              <label>
                Hora de Recogida (Hasta) <span className="required-mark">*</span>
              </label>
              <DatePicker
                selected={pickupUntil}
                onChange={(val) => setPickupUntil(val)}
                locale="es"
                showTimeSelect
                showTimeSelectOnly
                timeIntervals={15}
                timeCaption="Hora"
                dateFormat="HH:mm"
                timeFormat="HH:mm"
                placeholderText="HH:mm"
                className="datepicker-input"
              />
              {errors.pickupUntil && (
                <span className="form-error">{errors.pickupUntil}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>
                Fecha de Expiración <span className="required-mark">*</span>
              </label>
              <DatePicker
                selected={expiresDate}
                onChange={(val) => setExpiresDate(val)}
                locale="es"
                dateFormat="yyyy-MM-dd"
                placeholderText="YYYY-MM-DD"
                className="datepicker-input"
              />
            </div>

            <div className="form-group">
              <label>
                Hora de Expiración <span className="required-mark">*</span>
              </label>
              <DatePicker
                selected={expiresTime}
                onChange={(val) => setExpiresTime(val)}
                locale="es"
                showTimeSelect
                showTimeSelectOnly
                timeIntervals={15}
                timeCaption="Hora"
                dateFormat="HH:mm"
                timeFormat="HH:mm"
                placeholderText="HH:mm"
                className="datepicker-input"
              />
            </div>
          </div>
          {errors.expiresAt && (
            <span className="form-error">{errors.expiresAt}</span>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>Hora de Preparación (Fecha, opcional)</label>
              <DatePicker
                selected={preparedDate}
                onChange={(val) => setPreparedDate(val)}
                locale="es"
                dateFormat="yyyy-MM-dd"
                placeholderText="YYYY-MM-DD"
                className="datepicker-input"
                isClearable
              />
            </div>

            <div className="form-group">
              <label>Hora de Preparación (Hora, opcional)</label>
              <DatePicker
                selected={preparedTime}
                onChange={(val) => setPreparedTime(val)}
                locale="es"
                showTimeSelect
                showTimeSelectOnly
                timeIntervals={15}
                timeCaption="Hora"
                dateFormat="HH:mm"
                timeFormat="HH:mm"
                placeholderText="HH:mm"
                className="datepicker-input"
                isClearable
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="quantityAvailable">
                Cantidad Disponible <span className="required-mark">*</span>
              </label>
              <input
                id="quantityAvailable"
                type="number"
                min="1"
                step="1"
                value={quantityAvailable}
                onChange={(e) => setQuantityAvailable(e.target.value)}
              />
              {errors.quantityAvailable && (
                <span className="form-error">{errors.quantityAvailable}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="weightKg">
                Peso (kg) <span className="required-mark">*</span>
              </label>
              <input
                id="weightKg"
                type="number"
                min="0.001"
                step="0.001"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
              />
              {errors.weightKg && (
                <span className="form-error">{errors.weightKg}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="originalPrice">
                Precio Original <span className="required-mark">*</span>
              </label>
              <input
                id="originalPrice"
                type="number"
                min="0.01"
                step="0.01"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
              />
              {errors.originalPrice && (
                <span className="form-error">{errors.originalPrice}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="discountPercentage">
                Porcentaje de Descuento <span className="required-mark">*</span>
              </label>
              <select
                id="discountPercentage"
                value={discountPercentage}
                onChange={(e) => setDiscountPercentage(e.target.value)}
              >
                <option value="">Seleccionar...</option>
                {DISCOUNT_OPTIONS.map((pct) => (
                  <option key={pct} value={pct}>
                    {pct}%
                  </option>
                ))}
              </select>
              {errors.discountPercentage && (
                <span className="form-error">{errors.discountPercentage}</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="imageUrls">
              URLs de Imágenes (opcional, separadas por coma)
            </label>
            <input
              id="imageUrls"
              type="text"
              value={imageUrlsText}
              onChange={(e) => setImageUrlsText(e.target.value)}
              placeholder="https://ejemplo.com/img1.jpg, https://ejemplo.com/img2.jpg"
            />
          </div>

          <button
            type="submit"
            className="create-surpluses__submit"
            disabled={submitting}
          >
            {submitting ? "Guardando..." : "Crear Excedente"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default CreateSurpluses;
