function OrderQuantityGroup({ id, label, quantity, selections, groups, onQuantityChange, onSelectionChange }) {
  const count = Number(quantity) || 0

  return (
    <fieldset className="order-category">
      <legend>{label}</legend>
      <label className="ojolali-field order-category__quantity" htmlFor={`${id}-quantity`}>
        Jumlah {label.toLowerCase()}
        <input
          id={`${id}-quantity`}
          type="number"
          inputMode="numeric"
          min="0"
          max="20"
          step="1"
          value={quantity}
          onChange={(event) => onQuantityChange(event.target.value)}
        />
      </label>
      {count === 0 ? (
        <p className="order-category__empty">Tidak ada {label.toLowerCase()} dipilih.</p>
      ) : (
        <div className="order-category__selections">
          {Array.from({ length: count }, (_, index) => (
            <label className="ojolali-field" key={`${id}-${index}`}>
              {label} {index + 1}
              <select value={selections[index] || ''} onChange={(event) => onSelectionChange(index, event.target.value)}>
                <option value="">Pilih {label.toLowerCase()}</option>
                {groups.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.items.map((item) => (
                      <option key={item.value} value={item.value}>{item.label}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
          ))}
        </div>
      )}
    </fieldset>
  )
}

export default OrderQuantityGroup
