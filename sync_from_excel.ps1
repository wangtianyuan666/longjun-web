$ErrorActionPreference = 'Stop'

function Escape-Html([string]$value) {
    if ($null -eq $value) { return '' }
    return ($value -replace '&','&amp;' -replace '<','&lt;' -replace '>','&gt;' -replace '"','&quot;')
}

function Normalize-Images([string]$raw) {
    if ([string]::IsNullOrWhiteSpace($raw)) { return @() }

    $text = $raw.Trim()
    $parts = @()

    # Some rows use JSON-like arrays in a single cell.
    if ($text.StartsWith('[') -and $text.EndsWith(']')) {
        try {
            $parsed = $text | ConvertFrom-Json -ErrorAction Stop
            if ($parsed -is [System.Array]) {
                $parts = @($parsed)
            } elseif ($null -ne $parsed) {
                $parts = @([string]$parsed)
            }
        } catch {
            # Fall back to delimiter split below.
        }
    }

    if ($parts.Count -eq 0) {
        $parts = $text -split '[\|;,\r\n]'
    }

    $normalized = New-Object System.Collections.Generic.List[string]
    foreach ($p in $parts) {
        $v = [string]$p
        $v = $v.Trim().Trim('"').Trim("'").Trim('[', ']')
        if ([string]::IsNullOrWhiteSpace($v)) { continue }
        if ($v.Length -lt 4) { continue }
        $normalized.Add($v) | Out-Null
    }

    return @($normalized)
}

function Normalize-ColorToken([string]$color) {
    if ([string]::IsNullOrWhiteSpace($color)) { return 'black' }
    $c = $color.Trim().ToLowerInvariant()
    $c = $c -replace '[^a-z0-9]+', ' '
    $c = ($c -replace '\s+', ' ').Trim()

    if ($c -match 'white black|black white') { return 'white-black' }
    if ($c -match 'black|noir|jet black|matte black') { return 'black' }
    if ($c -match 'natural aluminum') { return 'natural-aluminum' }
    if ($c -match 'silver|aluminum|aluminium|chrome') { return 'silver' }
    if ($c -match 'white|ivory') { return 'white' }
    if ($c -match 'champagne') { return 'champagne' }
    if ($c -match 'gold|golden|brass') { return 'gold' }
    if ($c -match '^walnut$') { return 'walnut' }
    if ($c -match 'frosted glass natural color') { return 'frosted-glass-natural' }
    if ($c -match 'transfer print wood color') { return 'transfer-print-wood' }
    if ($c -match 'light brown wood') { return 'light-brown-wood' }
    if ($c -match 'dark brown wood') { return 'dark-brown-wood' }
    if ($c -match 'natural wood|wood color|wood') { return 'natural-wood' }
    if ($c -match '^taupe$') { return 'taupe' }
    if ($c -match 'charcoal gray|charcoal grey') { return 'charcoal-gray' }
    if ($c -match 'dark teal|teal') { return 'dark-teal' }
    if ($c -match 'light mint green') { return 'light-mint-green' }
    if ($c -match 'mint green|mint') { return 'mint-green' }
    if ($c -match 'sage green|sage') { return 'sage-green' }
    if ($c -match '^light green$') { return 'light-green' }
    if ($c -match 'bright green') { return 'bright-green' }
    if ($c -match 'pale blue') { return 'pale-blue' }
    if ($c -match 'sapphire blue') { return 'sapphire-blue' }
    if ($c -match 'burgundy purple|wine purple|burgundy|wine') { return 'burgundy-purple' }
    if ($c -match 'red brown') { return 'red-brown' }
    if ($c -match '^dark brown$') { return 'dark-brown' }
    if ($c -match '^light brown$') { return 'light-brown' }
    if ($c -match '^brown$|coffee|oak|teak') { return 'brown' }
    if ($c -match 'grey|gray|graphite') { return 'gray' }
    if ($c -match 'green|olive') { return 'green' }
    if ($c -match 'blue|navy') { return 'blue' }
    if ($c -match 'red|burgundy|wine') { return 'red' }
    if ($c -match 'purple|violet') { return 'purple' }
    if ($c -match 'beige yellow') { return 'beige-yellow' }
    if ($c -match 'yellow|cream') { return 'yellow' }
    if ($c -match 'beige|khaki|sand') { return 'beige' }

    return ($c -replace ' ', '-')
}

function Color-To-Style([string]$color) {
    $token = Normalize-ColorToken $color
    switch ($token) {
        'white-black' { return 'linear-gradient(90deg, #f4f4f4 0%, #f4f4f4 50%, #111111 50%, #111111 100%)' }
        'black' { return '#040404' }
        'natural-aluminum' { return 'linear-gradient(90deg, #879199 0%, #dbe2e6 52%, #7a858e 100%)' }
        'silver' { return 'linear-gradient(90deg, #7a7a7a 0%, #e7e7e7 52%, #8b8b8b 100%)' }
        'white' { return '#f4f4f4' }
        'champagne' { return 'linear-gradient(90deg, #b89b6a 0%, #e5d7b3 52%, #c4ab78 100%)' }
        'gold' { return 'linear-gradient(90deg, #7a622e 0%, #d8be80 52%, #8e7036 100%)' }
        'frosted-glass-natural' { return 'linear-gradient(135deg, #ece8dd 0%, #d6d0c2 48%, #f5f3ed 100%)' }
        'transfer-print-wood' { return 'linear-gradient(135deg, #a87449 0%, #c9986b 22%, #b58258 48%, #d0a47f 74%, #a67648 100%)' }
        'natural-wood' { return 'linear-gradient(135deg, #b8824f 0%, #d2a97e 22%, #bc8f63 48%, #d8b792 74%, #b88755 100%)' }
        'light-brown-wood' { return 'linear-gradient(135deg, #c79a6c 0%, #dfb68f 22%, #cfa57a 48%, #e5c5a2 74%, #c99868 100%)' }
        'dark-brown-wood' { return 'linear-gradient(135deg, #5a3a29 0%, #7a5138 22%, #664331 48%, #896047 74%, #563726 100%)' }
        'walnut' { return 'linear-gradient(135deg, #3a2418 0%, #5a3a28 22%, #4a2e1f 48%, #6a4730 74%, #3f281b 100%)' }
        'brown' { return '#8b5d3b' }
        'light-brown' { return '#b98761' }
        'dark-brown' { return '#65412c' }
        'red-brown' { return '#8c4f3f' }
        'taupe' { return '#8b7d73' }
        'charcoal-gray' { return '#596068' }
        'gray' { return '#b5b5b5' }
        'green' { return '#5f9f67' }
        'dark-teal' { return '#2f5f63' }
        'light-mint-green' { return '#b9eadf' }
        'mint-green' { return '#72cfb4' }
        'light-green' { return '#b8d88a' }
        'sage-green' { return '#8ea58d' }
        'bright-green' { return '#59b64f' }
        'pale-blue' { return '#8eaedf' }
        'sapphire-blue' { return '#3f66b7' }
        'blue' { return '#4f77c7' }
        'burgundy-purple' { return '#7c2f59' }
        'red' { return '#bf3f3f' }
        'purple' { return '#7a5ca5' }
        'beige-yellow' { return '#d8c279' }
        'yellow' { return '#d7bf4a' }
        'beige' { return '#d9c7a8' }
        default { return '#040404' }
    }
}

function Get-DetailTemplatePath([string]$rootPath, [object]$record, [hashtable]$groupedByMain) {
    $mainModelPath = Join-Path $rootPath ($record.MainModel + '.html')
    if ((Test-Path $mainModelPath) -and ($mainModelPath -ne (Join-Path $rootPath ($record.ProductNo + '.html')))) {
        return $mainModelPath
    }

    if ($groupedByMain.ContainsKey($record.MainModel)) {
        foreach ($variant in $groupedByMain[$record.MainModel]) {
            if ($variant.ProductNo -eq $record.ProductNo) { continue }

            $variantPath = Join-Path $rootPath ($variant.ProductNo + '.html')
            if (Test-Path $variantPath) {
                return $variantPath
            }
        }
    }

    $fallbackPath = Join-Path $rootPath 'product-detail.html'
    if (Test-Path $fallbackPath) {
        return $fallbackPath
    }

    return $null
}

function Get-ProductFolderImages([string]$rootPath, [string]$productNo) {
    if ([string]::IsNullOrWhiteSpace($productNo)) { return @() }

    $folder = Join-Path $rootPath (Join-Path '官网图片\网站图片' $productNo)
    if (-not (Test-Path $folder)) { return @() }

    $files = Get-ChildItem -Path $folder -File | Sort-Object Name
    if ($null -eq $files -or $files.Count -eq 0) { return @() }

    return @($files | ForEach-Object { ('官网图片/网站图片/{0}/{1}' -f $productNo, $_.Name) })
}

$root = (Get-Location).Path
$xlsxFile = Get-ChildItem -Path $root -File -Filter '*.xlsx' | Sort-Object LastWriteTime -Descending | Select-Object -First 1
if ($null -eq $xlsxFile) { throw "Workbook not found in $root" }
$xlsx = $xlsxFile.FullName

$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$excel.DisplayAlerts = $false
$wb = $excel.Workbooks.Open($xlsx)
$ws = $wb.Worksheets.Item(1)
$used = $ws.UsedRange
$rowCount = $used.Rows.Count
$colCount = $used.Columns.Count

$headers = @{}
for ($c = 1; $c -le $colCount; $c++) {
    $name = [string]$ws.Cells.Item(1,$c).Value2
    if (-not [string]::IsNullOrWhiteSpace($name)) { $headers[$name.Trim()] = $c }
}

$required = @('Main Model','Color','Corresponding Product No.','Product Title','Ordered Image Paths')
foreach ($r in $required) {
    if (-not $headers.ContainsKey($r)) { throw "Missing required column: $r" }
}

$records = New-Object System.Collections.Generic.List[object]
for ($r = 2; $r -le $rowCount; $r++) {
    $main = [string]$ws.Cells.Item($r,$headers['Main Model']).Value2
    $color = [string]$ws.Cells.Item($r,$headers['Color']).Value2
    $no = [string]$ws.Cells.Item($r,$headers['Corresponding Product No.']).Value2
    $title = [string]$ws.Cells.Item($r,$headers['Product Title']).Value2
    $imgsRaw = [string]$ws.Cells.Item($r,$headers['Ordered Image Paths']).Value2

    $main = if ($main) { $main.Trim() } else { '' }
    $color = if ($color) { $color.Trim() } else { '' }
    $no = if ($no) { $no.Trim() } else { '' }
    $title = if ($title) { $title.Trim() } else { '' }
    $imgs = @(Normalize-Images $(if ($imgsRaw) { $imgsRaw.Trim() } else { '' }))
    $imgs = @($imgs | Where-Object { -not [string]::IsNullOrWhiteSpace($_) -and $_ -notmatch 'FOLDER NOT FOUND' })
    if ($imgs.Count -eq 0) {
        $imgs = @(Get-ProductFolderImages -rootPath $root -productNo $no)
    }

    if ([string]::IsNullOrWhiteSpace($main) -or [string]::IsNullOrWhiteSpace($no)) { continue }

    $records.Add([PSCustomObject]@{
        MainModel = $main
        Color = $color
        ProductNo = $no
        ProductTitle = $(if ([string]::IsNullOrWhiteSpace($title)) { "Product - $no" } else { $title })
        Images = $imgs
        ImagesJoined = ($imgs -join '|')
        ColorToken = (Normalize-ColorToken $color)
        ColorStyle = (Color-To-Style $color)
    }) | Out-Null
}

$wb.Close($false)
$excel.Quit()
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($used) | Out-Null
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($ws) | Out-Null
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($wb) | Out-Null
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null
[GC]::Collect(); [GC]::WaitForPendingFinalizers()

$byProduct = @{}
foreach ($rec in $records) { $byProduct[$rec.ProductNo.ToUpperInvariant()] = $rec }
$byMain = @{}
($records | Group-Object MainModel) | ForEach-Object {
    $byMain[$_.Name] = @($_.Group | Sort-Object ProductNo -Unique)
}

$encoding = New-Object System.Text.UTF8Encoding($false)
$createdDetail = 0
$updatedDetail = 0
$updatedCategoryCards = 0
$updatedCategoryFiles = New-Object System.Collections.Generic.List[string]
$missingDetail = New-Object System.Collections.Generic.List[string]

foreach ($rec in $records) {
    $file = Join-Path $root ($rec.ProductNo + '.html')
    if (-not (Test-Path $file)) {
        $templatePath = Get-DetailTemplatePath -rootPath $root -record $rec -groupedByMain $byMain
        if ($null -eq $templatePath) {
            $missingDetail.Add($rec.ProductNo + '.html') | Out-Null
            continue
        }

        $templateContent = [System.IO.File]::ReadAllText($templatePath)
        [System.IO.File]::WriteAllText($file, $templateContent, $encoding)
        $createdDetail++
    }

    $content = [System.IO.File]::ReadAllText($file)
    if ($content -notmatch 'product-showcase-title' -or $content -notmatch 'product-showcase-media') {
        $templatePath = Get-DetailTemplatePath -rootPath $root -record $rec -groupedByMain $byMain
        if ($null -ne $templatePath -and $templatePath -ne $file) {
            $content = [System.IO.File]::ReadAllText($templatePath)
        }
    }
    $orig = $content

    # Recover malformed attributes left by previous bad rewrites (e.g. class=""x"").
    $content = [regex]::Replace(
        $content,
        '((?:class|src|alt|href|style|title|aria-label|data-[a-z0-9\-]+))=""([^"\r\n]*?)""',
        '$1="$2"',
        [System.Text.RegularExpressions.RegexOptions]::IgnoreCase
    )

    $titleEsc = Escape-Html $rec.ProductTitle
    $img1 = if ($rec.Images.Count -gt 0) { $rec.Images[0] } else { 'assets/images/blank-clock.svg' }
    $img2 = if ($rec.Images.Count -gt 1) { $rec.Images[1] } else { $img1 }
    $secondStyle = if ($rec.Images.Count -gt 1) { 'margin-top:10px;' } else { 'margin-top:10px; display: none;' }

    $mainBlock = @"
                        <div class="image-container product-showcase-image">
                            <img src="$img1" alt="$titleEsc">
                        </div>
"@

    $secondAlt = Escape-Html ($rec.ProductTitle + ' image 2')
    $secondBlock = '                        <div class="image-container" style="{0}"><img src="{1}" alt="{2}"></div>' -f $secondStyle, $img2, $secondAlt

    $content = [regex]::Replace($content, '(?s)<div class="image-container product-showcase-image">.*?</div>', [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $mainBlock }, 1)
    $content = [regex]::Replace($content, '(?s)<div class="image-container" style="margin-top:10px;[^"]*">.*?</div>', [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $secondBlock }, 1)

    $variants = $byMain[$rec.MainModel]
    $btnLines = foreach ($v in $variants) {
        $active = if ($v.ProductNo -eq $rec.ProductNo) { ' active' } else { '' }
        $aria = Escape-Html $(if ([string]::IsNullOrWhiteSpace($v.Color)) { 'Color' } else { $v.Color })
        '                            <button type="button" class="product-color-btn{0}" data-color="{1}" aria-label="{2}" data-product-no="{3}" data-images="{4}"></button>' -f $active, $v.ColorToken, $aria, $v.ProductNo, $v.ImagesJoined
    }
    $swatchBlock = '                        <div class="product-color-swatches" aria-label="Product color options">' + "`r`n" + ($btnLines -join "`r`n") + "`r`n                        </div>"
    $content = [regex]::Replace($content, '(?s)<div class="product-color-swatches" aria-label="Product color options">.*?</div>', [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $swatchBlock }, 1)

    $content = [regex]::Replace($content, '(?s)<title>.*?</title>', "    <title>$titleEsc</title>", 1)
    $content = [regex]::Replace($content, '(?s)<h1 class="product-showcase-title">.*?</h1>', "                        <h1 class=""product-showcase-title"">$titleEsc</h1>", 1)

    $selectedColor = Escape-Html $(if ([string]::IsNullOrWhiteSpace($rec.Color)) { '-' } else { $rec.Color })
    $content = [regex]::Replace($content, '(?s)(<span class="meta-label">Selected Color:</span>\s*<span class="meta-value">).*?(</span>)', "`$1$selectedColor`$2", 1)
    $productNoEsc = Escape-Html $rec.ProductNo
    $metaTail = @"
                            <span class="meta-label">Product No.:</span>
                            <span class="meta-value">$productNoEsc</span>
"@
    $content = [regex]::Replace(
        $content,
        '(?s)(<span class="meta-label">Selected Color:</span>\s*<span class="meta-value">.*?</span>\s*<span class="meta-separator">\|</span>\s*).*?(\s*</div>)',
        [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $m.Groups[1].Value + $metaTail + $m.Groups[2].Value },
        1
    )

    $tableRows = foreach ($v in $variants) {
        $variantColor = Escape-Html $(if ([string]::IsNullOrWhiteSpace($v.Color)) { '-' } else { $v.Color })
        $variantProductNo = Escape-Html $v.ProductNo
        '                                        <tr><td>{0}</td><td>.</td><td>{1}</td></tr>' -f $variantProductNo, $variantColor
    }
    $tableBlock = '                                    <table class="accordion-colour-table">' + "`r`n" + ($tableRows -join "`r`n") + "`r`n                                    </table>"
    $content = [regex]::Replace($content, '(?s)<table class="accordion-colour-table">.*?</table>', [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $tableBlock }, 1)

    if ($content -ne $orig) {
        [System.IO.File]::WriteAllText($file, $content, $encoding)
        $updatedDetail++
    }
}

$categoryPages = @('wall-clocks.html','pendulum-clocks.html','table-clocks.html','flip-clocks.html')
foreach ($page in $categoryPages) {
    $path = Join-Path $root $page
    if (-not (Test-Path $path)) { continue }

    $content = [System.IO.File]::ReadAllText($path)
    $orig = $content

    # Recover malformed attributes left by previous bad rewrites (e.g. href=""x"").
    $content = [regex]::Replace(
        $content,
        '((?:class|src|alt|href|style|title|aria-label|data-[a-z0-9\-]+))=""([^"\r\n]*?)""',
        '$1="$2"',
        [System.Text.RegularExpressions.RegexOptions]::IgnoreCase
    )

    $content = [regex]::Replace($content, '(?s)<div class="wall-product-card">.*?</div>\s*</div>', [System.Text.RegularExpressions.MatchEvaluator]{
        param($m)
        $block = $m.Value
        $hrefMatch = [regex]::Match($block, '<a\s+href="([^"]+)"\s+class="wall-product-image-link">')
        if (-not $hrefMatch.Success) { return $block }

        $no = [System.IO.Path]::GetFileNameWithoutExtension($hrefMatch.Groups[1].Value)
        if ([string]::IsNullOrWhiteSpace($no)) { return $block }
        $key = $no.ToUpperInvariant()
        $rec = $null
        if ($byProduct.ContainsKey($key)) {
            $rec = $byProduct[$key]
        } elseif ($byMain.ContainsKey($no)) {
            $rec = @($byMain[$no] | Sort-Object ProductNo)[0]
        }
        if ($null -eq $rec) { return $block }

        $no = $rec.ProductNo
        $img = if ($rec.Images.Count -gt 0) { $rec.Images[0] } else { 'assets/images/blank-clock.svg' }
        $titleEsc = Escape-Html $rec.ProductTitle
        $variants = $byMain[$rec.MainModel]

        $swatches = foreach ($v in $variants) {
            $swTitle = Escape-Html $(if ([string]::IsNullOrWhiteSpace($v.Color)) { 'Color' } else { $v.Color })
            $style = Escape-Html $v.ColorStyle
            '                                    <span class="color-swatch" style="background: {0};" title="{1}"></span>' -f $style, $swTitle
        }

        $swatchBlock = '                                <div class="wall-product-colors" aria-label="Available colors">' + "`r`n" + ($swatches -join "`r`n") + "`r`n                                </div>"

        $newBlock = $block
        $newImage = @"
                                <a href="$no.html" class="wall-product-image-link">
                                    <img src="$img" alt="$titleEsc">
                                </a>
"@
        $newTitle = '                                <h5><a href="{0}.html" class="wall-product-title-link">{1}</a></h5>' -f $no, $titleEsc

        $newBlock = [regex]::Replace($newBlock, '(?s)<a href="[^"]+" class="wall-product-image-link">\s*<img src="[^"]*" alt="[^"]*">\s*</a>', [System.Text.RegularExpressions.MatchEvaluator]{ param($x) $newImage }, 1)
        $newBlock = [regex]::Replace($newBlock, '(?s)<h5><a href="[^"]+" class="wall-product-title-link">.*?</a></h5>', [System.Text.RegularExpressions.MatchEvaluator]{ param($x) $newTitle }, 1)
        $newBlock = [regex]::Replace($newBlock, '(?s)<div class="wall-product-colors" aria-label="Available colors">.*?</div>', [System.Text.RegularExpressions.MatchEvaluator]{ param($x) $swatchBlock }, 1)

        if ($newBlock -ne $block) { $script:updatedCategoryCards++ }
        return $newBlock
    })

    if ($content -ne $orig) {
        [System.IO.File]::WriteAllText($path, $content, $encoding)
        $updatedCategoryFiles.Add($page) | Out-Null
    }
}

Write-Output "CREATED_DETAIL_FILES=$createdDetail"
Write-Output "UPDATED_DETAIL_FILES=$updatedDetail"
Write-Output "UPDATED_CATEGORY_FILES_COUNT=$($updatedCategoryFiles.Count)"
Write-Output ("UPDATED_CATEGORY_FILES=" + (($updatedCategoryFiles | Sort-Object -Unique) -join ','))
Write-Output "UPDATED_CATEGORY_CARDS=$updatedCategoryCards"
Write-Output "MISSING_DETAIL_COUNT=$($missingDetail.Count)"
if ($missingDetail.Count -gt 0) {
    Write-Output ("MISSING_DETAIL=" + (($missingDetail | Sort-Object -Unique) -join ','))
}

