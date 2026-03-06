<?php
require __DIR__ . '/../config/bootstrap.php';
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Gastos Analítica</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH" crossorigin="anonymous">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    <link rel="stylesheet" href="/assets/styles.css">
</head>
<body>
<div class="container py-4" data-api-base="<?php echo htmlspecialchars(API_BASE_URL, ENT_QUOTES, 'UTF-8'); ?>">
    <div class="row g-2 view-toggle mb-3">
        <div class="col-4"><button class="btn w-100 view-btn" data-view="day">Diaria</button></div>
        <div class="col-4"><button class="btn w-100 view-btn" data-view="week">Semanal</button></div>
        <div class="col-4"><button class="btn w-100 view-btn" data-view="month">Mensual</button></div>
    </div>

    <div class="d-flex align-items-center justify-content-between mb-3" id="period-controls">
        <button class="btn btn-outline-secondary" id="prev-period">&#8592;</button>
        <div class="text-center flex-grow-1 mx-3">
            <div class="fw-semibold" id="period-label">--/--/----</div>
        </div>
        <button class="btn btn-outline-secondary" id="next-period">&#8594;</button>
    </div>

    <div class="text-center mb-3">
        <div class="fw-bold display-6" id="total-amount">$ 0,00</div>
        <div class="small text-muted">Importe total del periodo</div>
    </div>

    <div class="text-center mb-4" id="comparison-container" style="display:none;">
        <div class="small" id="comparison-text"></div>
    </div>

    <div class="card mb-4">
        <div class="card-body">
            <div class="row g-4 chart-grid">
                <div class="col-12 col-lg-6">
                    <div class="chart-wrapper">
                        <canvas id="category-chart"></canvas>
                    </div>
                </div>
                <div class="col-12 col-lg-6">
                    <div class="chart-wrapper chart-wrapper-bar">
                        <canvas id="comparison-chart"></canvas>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <div class="card mb-3">
        <div class="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div class="d-flex align-items-center gap-2">
                <button class="btn btn-sm btn-link p-0 text-success" id="export-period" title="Descargar gastos del periodo" aria-label="Descargar gastos del periodo">
                    <i class="bi bi-file-earmark-excel"></i>
                </button>
                <span>Gastos del periodo</span>
            </div>
            <div class="d-flex align-items-center gap-2">
                <label for="category-filter" class="small text-muted mb-0">Categoría</label>
                <select id="category-filter" class="form-select form-select-sm" style="min-width: 220px;">
                    <option value="">Todas</option>
                </select>
            </div>
        </div>
        <div class="table-responsive">
            <table class="table table-striped mb-0" id="expenses-table">
                <thead>
                <tr>
                    <th>Fecha</th>
                    <th>Categoría</th>
                    <th>Detalle</th>
                    <th class="text-end">Importe</th>
                </tr>
                </thead>
                <tbody>
                <tr><td colspan="4" class="text-center text-muted">Sin datos</td></tr>
                </tbody>
            </table>
        </div>
    </div>

    <div class="card mt-4" id="monthly-daily-chart-container" style="display:none;">
        <div class="card-header">Total gastado por día (mes)</div>
        <div class="card-body">
            <div class="monthly-daily-chart-wrapper">
                <canvas id="monthly-daily-chart"></canvas>
            </div>
        </div>
    </div>
</div>

<script src="https://code.jquery.com/jquery-3.6.4.min.js" integrity="sha256-oP6HI9z1XaZNBrJURtCoUT5SUnxFr8s3BzRl+cbzUq8=" crossorigin="anonymous"></script>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js" integrity="sha384-ENjdO4Dr2bkBIFxQpeoTz1HIcje39Wm4jDKdf19U8gI4ddQ3GYNS7NTKfAdVQSZe" crossorigin="anonymous"></script>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.2/dist/chart.umd.min.js" crossorigin="anonymous"></script>
<script src="/assets/app.js"></script>
</body>
</html>
