'use client';

import * as React from 'react';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';

interface ColData {
  label: string;
}

interface CellData {
  v: string | number | null;
}

interface RowData {
  c: CellData[];
}

interface SheetData {
  table: {
    cols: ColData[];
    rows: RowData[];
  };
}

interface Row {
  [key: string]: string | number | null;
}

export default function DataTable() {
  const [searchText, setSearchText] = React.useState('');
  const [filteredRows, setFilteredRows] = React.useState<Row[]>([]);
  const [dataGridColumns, setDataGridColumns] = React.useState<GridColDef<Row>[]>([]);
  const [loading, setLoading] = React.useState(false);

  const neededCols = ["Production Order", "Size", "Work Center", "Shift", "Color", "Style"];

  // Setup columns
  React.useEffect(() => {
    const cols: GridColDef<Row>[] = neededCols.map((col) => ({
      field: col,
      headerName: col,
      flex: 1,
    }));
    setDataGridColumns(cols);
  }, []);

  const handleSearchClick = async () => {
    if (!searchText) {
      setFilteredRows([]);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        "https://docs.google.com/spreadsheets/d/14Nm-abs3wB6tBMXieqMd00Jt7QM8JWPR/gviz/tq?tqx=out:json&gid=1484458301"
      );
      let text = await res.text();
      text = text.replace(/^[\s\S]*google\.visualization\.Query\.setResponse\(/, "")
        .replace(/\);$/, "");
      const json: SheetData = JSON.parse(text);

      const headerRow = json.table.cols.map(c => c.label?.trim() ?? "");

      const rows: Row[] = json.table.rows.map(r => {
        const obj: Row = {};
        neededCols.forEach(col => {
          const idx = headerRow.findIndex(h => h.toLowerCase() === col.toLowerCase());
          obj[col] = idx !== -1 && r.c?.[idx]?.v != null ? r.c[idx].v : "";
        });
        return obj;
      });

      // Filter by Production Order
      const filtered = rows.filter(row =>
        String(row["Production Order"]).toLowerCase().includes(searchText.toLowerCase())
      );

      // Deduplicate rows
      const seen = new Set<string>();
      const uniqueRows = filtered.filter(row => {
        const key = neededCols.map(col => row[col]).join('|');
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

      setFilteredRows(uniqueRows);
    } catch (error) {
      console.error("Error fetching sheet:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card sx={{ margin: 4, elevation: 3 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <TextField
            placeholder="Enter PO number"
            variant="outlined"
            size="small"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            sx={{ width: '30%' }}
          />
          <Button
            variant="contained"
            color="primary"
            onClick={handleSearchClick}
            sx={{ height: 40 }}
          >
            Search
          </Button>
        </Box>

        <Box sx={{ height: 600, width: '100%', position: 'relative' }}>
          <DataGrid
            rows={filteredRows.map((row, index) => ({ id: index, ...row }))}
            columns={dataGridColumns}
            rowHeight={40}
            disableColumnFilter
            disableColumnMenu
            disableColumnSelector
            disableDensitySelector
            disableRowSelectionOnClick
            hideFooter
            sx={{ border: 0 }}
            loading={loading}
          />

          {loading && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                bgcolor: 'rgba(255,255,255,0.5)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                zIndex: 1,
              }}
            >
              <CircularProgress />
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
