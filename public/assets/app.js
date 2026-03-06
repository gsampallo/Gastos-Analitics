(function ($) {
  const config = {
    apiBase: document.querySelector('.container')?.dataset.apiBase || '',
  };

  // Construye URL hacia el proxy PHP para evitar CORS contra el microservicio
  const proxyUrl = (path, params) => {
    const search = params ? `&${params.toString()}` : '';
    return `/proxy.php?path=${encodeURIComponent(path)}${search}`;
  };

  const state = {
    view: 'day',
    pivot: new Date(),
    range: { from: null, to: null },
    pieChart: null,
    comparisonChart: null,
    monthlyDailyChart: null,
    allItems: [],
    selectedCategory: '',
  };

  const viewColors = {
    day: '#f7bfb4',
    week: '#c9e4de',
    month: '#f6e7a1',
  };

  const pad = (n) => (n < 10 ? '0' + n : '' + n);

  const formatDateLabel = (date) => `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;

  const formatDateFile = (date) => `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;

  const formatDateTimeISO = (date) => {
    return (
      date.getFullYear() +
      '-' +
      pad(date.getMonth() + 1) +
      '-' +
      pad(date.getDate()) +
      'T' +
      pad(date.getHours()) +
      ':' +
      pad(date.getMinutes()) +
      ':' +
      pad(date.getSeconds())
    );
  };

  const formatCurrency = (value) => {
    const num = Number(value) || 0;
    return num.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 2 });
  };

  const computeRange = () => {
    const base = new Date(state.pivot.getTime());
    let from;
    let to;

    if (state.view === 'day') {
      from = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 0, 0, 0);
      to = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 23, 59, 59);
    } else if (state.view === 'week') {
      const day = base.getDay();
      const diffToMonday = day === 0 ? -6 : 1 - day; // Monday as first day
      from = new Date(base);
      from.setDate(base.getDate() + diffToMonday);
      from.setHours(0, 0, 0, 0);
      to = new Date(from);
      to.setDate(from.getDate() + 6);
      to.setHours(23, 59, 59, 999);
    } else {
      from = new Date(base.getFullYear(), base.getMonth(), 1, 0, 0, 0);
      to = new Date(base.getFullYear(), base.getMonth() + 1, 0, 23, 59, 59);
    }

    state.range = { from, to };
  };

  const computePreviousRange = () => {
    const base = new Date(state.pivot.getTime());
    let from;
    let to;

    if (state.view === 'day') {
      base.setDate(base.getDate() - 1);
      from = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 0, 0, 0);
      to = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 23, 59, 59);
    } else if (state.view === 'week') {
      const day = base.getDay();
      const diffToMonday = day === 0 ? -6 : 1 - day;
      from = new Date(base);
      from.setDate(base.getDate() + diffToMonday - 7);
      from.setHours(0, 0, 0, 0);
      to = new Date(from);
      to.setDate(from.getDate() + 6);
      to.setHours(23, 59, 59, 999);
    } else {
      base.setMonth(base.getMonth() - 1);
      from = new Date(base.getFullYear(), base.getMonth(), 1, 0, 0, 0);
      to = new Date(base.getFullYear(), base.getMonth() + 1, 0, 23, 59, 59);
    }

    return { from, to };
  };

  const updateButtons = () => {
    $('.view-btn').each(function () {
      const view = $(this).data('view');
      const isActive = view === state.view;
      $(this)
        .toggleClass('active', isActive)
        .css('background-color', isActive ? viewColors[view] : '#ffffff')
        .css('border-color', viewColors[view]);
    });
  };

  const updatePeriodLabel = () => {
    const { from, to } = state.range;
    const label = state.view === 'day' ? formatDateLabel(from) : `${formatDateLabel(from)} - ${formatDateLabel(to)}`;
    $('#period-label').text(label);
  };

  const buildTotalsByCategory = (items) => {
    const totalsByCategory = {};
    items.forEach((item) => {
      const cat = item.categoria || 'Sin categoría';
      const amount = Number(item.importe) || 0;
      totalsByCategory[cat] = (totalsByCategory[cat] || 0) + amount;
    });
    return totalsByCategory;
  };

  const renderPieChart = (items) => {
    if (state.pieChart) {
      state.pieChart.destroy();
      state.pieChart = null;
    }

    const totalsByCategory = buildTotalsByCategory(items);
    const labels = Object.keys(totalsByCategory);
    const data = Object.values(totalsByCategory);

    if (!labels.length || data.every((v) => v === 0)) {
      return;
    }

    const ctx = document.getElementById('category-chart');
    if (!ctx) return;

    state.pieChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels,
        datasets: [
          {
            data,
            backgroundColor: ['#f7bfb4', '#c9e4de', '#f6e7a1', '#d0bdf4', '#b8c6db', '#ffd8be', '#ffdce5', '#c7ecee'],
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
          },
        },
      },
    });
  };

  const renderComparisonChart = (currentItems, previousItems) => {
    if (state.comparisonChart) {
      state.comparisonChart.destroy();
      state.comparisonChart = null;
    }

    const currentTotals = buildTotalsByCategory(currentItems);
    const previousTotals = buildTotalsByCategory(previousItems);
    const categorySet = new Set([...Object.keys(currentTotals), ...Object.keys(previousTotals)]);
    const labels = [...categorySet].sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }));

    if (!labels.length) {
      return;
    }

    const currentData = labels.map((label) => currentTotals[label] || 0);
    const previousData = labels.map((label) => previousTotals[label] || 0);

    const ctx = document.getElementById('comparison-chart');
    if (!ctx) return;

    state.comparisonChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Periodo actual',
            data: currentData,
            backgroundColor: '#c9e4de',
          },
          {
            label: 'Periodo anterior',
            data: previousData,
            backgroundColor: '#f7bfb4',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
          },
        },
        scales: {
          y: {
            beginAtZero: true,
          },
        },
      },
    });
  };

  const renderMonthlyDailyChart = (items) => {
    const $container = $('#monthly-daily-chart-container');

    if (state.monthlyDailyChart) {
      state.monthlyDailyChart.destroy();
      state.monthlyDailyChart = null;
    }

    if (state.view !== 'month') {
      $container.hide();
      return;
    }

    const from = state.range.from;
    const year = from.getFullYear();
    const month = from.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const totalsByDay = Array(daysInMonth).fill(0);
    items.forEach((item) => {
      const date = new Date(item.fecha);
      if (date.getFullYear() === year && date.getMonth() === month) {
        const dayIndex = date.getDate() - 1;
        totalsByDay[dayIndex] += Number(item.importe) || 0;
      }
    });

    const labels = Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      return `${pad(day)}/${pad(month + 1)}`;
    });

    const ctx = document.getElementById('monthly-daily-chart');
    if (!ctx) {
      $container.hide();
      return;
    }

    state.monthlyDailyChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Total diario',
            data: totalsByDay,
            backgroundColor: '#b8c6db',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
          },
        },
        scales: {
          y: {
            beginAtZero: true,
          },
        },
      },
    });

    $container.show();
  };

  const renderTable = (items) => {
    const $tbody = $('#expenses-table tbody');
    $tbody.empty();

    if (!items.length) {
      $tbody.append('<tr><td colspan="4" class="text-center text-muted">Sin datos</td></tr>');
      return;
    }

    let totalFiltered = 0;

    items.forEach((item) => {
      const date = new Date(item.fecha);
      const amount = Number(item.importe) || 0;
      totalFiltered += amount;
      const row = `
        <tr>
          <td>${formatDateLabel(date)}</td>
          <td>${item.categoria}</td>
          <td>${item.detalle}</td>
          <td class="text-end">${formatCurrency(amount)}</td>
        </tr>
      `;
      $tbody.append(row);
    });

    const totalRow = `
      <tr class="table-total-row">
        <td colspan="3" class="text-end">Total</td>
        <td class="text-end">${formatCurrency(totalFiltered)}</td>
      </tr>
    `;
    $tbody.append(totalRow);
  };

  const populateCategoryFilter = (items) => {
    const $filter = $('#category-filter');
    const previousValue = state.selectedCategory;
    const categories = [...new Set(items.map((item) => item.categoria).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, 'es', { sensitivity: 'base' })
    );

    $filter.empty();
    $filter.append('<option value="">Todas</option>');
    categories.forEach((category) => {
      $filter.append(`<option value="${category}">${category}</option>`);
    });

    if (previousValue && categories.includes(previousValue)) {
      $filter.val(previousValue);
    } else {
      state.selectedCategory = '';
      $filter.val('');
    }
  };

  const getFilteredItems = () => {
    if (!state.selectedCategory) {
      return state.allItems;
    }

    return state.allItems.filter((item) => item.categoria === state.selectedCategory);
  };

  const setLoading = (loading) => {
    $('#prev-period, #next-period, .view-btn, #export-period, #category-filter').prop('disabled', loading);
  };

  const fetchAllComprobantes = async (from, to) => {
    const pageSize = 200;
    let page = 1;
    let total = 0;
    let allItems = [];

    do {
      const params = new URLSearchParams({
        fecha_desde: formatDateTimeISO(from),
        fecha_hasta: formatDateTimeISO(to),
        sort: 'fecha',
        order: 'desc',
        size: String(pageSize),
        page: String(page),
      });

      const res = await fetch(proxyUrl('/api/v1/comprobantes', params));
      if (!res.ok) {
        throw new Error('No se pudo obtener el listado de comprobantes.');
      }

      const data = await res.json();
      const items = Array.isArray(data.items) ? data.items : [];
      total = Number(data.total || 0);
      allItems = allItems.concat(items);
      page += 1;
    } while (allItems.length < total);

    return allItems;
  };

  const fetchData = async () => {
    computeRange();
    updatePeriodLabel();
    updateButtons();

    const { from, to } = state.range;
    const prevRange = computePreviousRange();

    setLoading(true);
    try {
      const listPromise = fetchAllComprobantes(from, to);
      const prevListPromise = fetchAllComprobantes(prevRange.from, prevRange.to);
      const sumParams = new URLSearchParams({
        fecha_desde: formatDateTimeISO(from),
        fecha_hasta: formatDateTimeISO(to),
      });
      const sumPromise = fetch(proxyUrl('/api/v1/comprobantes/sum', sumParams));

      const prevSumParams = new URLSearchParams({
        fecha_desde: formatDateTimeISO(prevRange.from),
        fecha_hasta: formatDateTimeISO(prevRange.to),
      });
      const prevSumPromise = fetch(proxyUrl('/api/v1/comprobantes/sum', prevSumParams));

      const [items, previousItems, sumRes, prevSumRes] = await Promise.all([
        listPromise,
        prevListPromise,
        sumPromise,
        prevSumPromise,
      ]);

      if (!sumRes.ok) {
        throw new Error('No se pudo obtener la información del microservicio.');
      }

      const sumData = await sumRes.json();

      state.allItems = items;
      populateCategoryFilter(items);
      renderTable(getFilteredItems());
      renderPieChart(items);
      renderComparisonChart(items, previousItems);
      renderMonthlyDailyChart(items);

      const total = Number(sumData.total_importe || 0);
      $('#total-amount').text(formatCurrency(total));

      // Comparación con periodo anterior
      if (prevSumRes.ok) {
        const prevSumData = await prevSumRes.json();
        const prevTotal = Number(prevSumData.total_importe || 0);
        const diff = total - prevTotal;
        const percent = prevTotal !== 0 ? ((diff / prevTotal) * 100) : 0;
        
        if (diff !== 0) {
          const sign = diff > 0 ? '+' : '';
          const color = diff > 0 ? 'text-danger' : 'text-success';
          const text = `${sign}${formatCurrency(diff)} (${sign}${percent.toFixed(1)}%) respecto al periodo anterior`;
          $('#comparison-text').html(`<span class="${color}">${text}</span>`);
          $('#comparison-container').show();
        } else {
          $('#comparison-container').hide();
        }
      } else {
        $('#comparison-container').hide();
      }
    } catch (err) {
      console.error('Error al cargar datos del periodo:', err);
      $('#comparison-container').hide();
      $('#monthly-daily-chart-container').hide();
    } finally {
      setLoading(false);
    }
  };

  const movePeriod = (direction) => {
    const delta = direction === 'next' ? 1 : -1;
    const base = new Date(state.pivot.getTime());

    if (state.view === 'day') {
      base.setDate(base.getDate() + delta);
    } else if (state.view === 'week') {
      base.setDate(base.getDate() + delta * 7);
    } else {
      base.setMonth(base.getMonth() + delta);
    }

    state.pivot = base;
    fetchData();
  };

  const exportPeriod = () => {
    const { from, to } = state.range;
    const exportParams = new URLSearchParams({
      fecha_desde: formatDateTimeISO(from),
      fecha_hasta: formatDateTimeISO(to),
    });
    const url = proxyUrl('/api/v1/comprobantes/export', exportParams);
    $('#export-period').prop('disabled', true);
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Error de exportación');
        return res.blob();
      })
      .then((blob) => {
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        const fromLabel = formatDateFile(state.range.from);
        const toLabel = formatDateFile(state.range.to);
        const name = fromLabel === toLabel ? `${fromLabel}.xlsx` : `${fromLabel}-${toLabel}.xlsx`;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(downloadUrl);
      })
      .catch((err) => console.error('Error al descargar el periodo:', err))
      .finally(() => $('#export-period').prop('disabled', false));
  };

  const bindEvents = () => {
    $('.view-btn').on('click', function () {
      const newView = $(this).data('view');
      if (newView === state.view) return;
      state.view = newView;
      state.pivot = new Date();
      fetchData();
    });

    $('#prev-period').on('click', () => movePeriod('prev'));
    $('#next-period').on('click', () => movePeriod('next'));
    $('#export-period').on('click', exportPeriod);
    $('#category-filter').on('change', function () {
      state.selectedCategory = $(this).val() || '';
      renderTable(getFilteredItems());
    });
  };

  $(document).ready(() => {
    bindEvents();
    fetchData();
  });
})(jQuery);
