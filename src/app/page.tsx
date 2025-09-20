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
  const [searchText, setSearchText] = React.useState<string>('');
  const [allRows, setAllRows] = React.useState<Row[]>([]);
  const [filteredRows, setFilteredRows] = React.useState<Row[]>([]);
  const [dataGridColumns, setDataGridColumns] = React.useState<GridColDef<Row>[]>([]);
  const [loading, setLoading] = React.useState(false);

  const neededCols = ["Production Order", "Size", "Work Center", "Shift", "Color", "Style"];

  // Define columns once
  React.useEffect(() => {
    const gridCols: GridColDef<Row>[] = neededCols.map((col) => ({
      field: col,
      headerName: col,
      flex: 1,
    }));
    setDataGridColumns(gridCols);
  }, []);

  const handleSearchClick = async () => {
    if (!searchText) {
      setFilteredRows([]); // empty rows if search is empty
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        "https://docs.google.com/spreadsheets/d/14Nm-abs3wB6tBMXieqMd00Jt7QM8JWPR/gviz/tq?tqx=out:json&gid=1484458301"
      );
      let text = await res.text();
      text = text
        .replace(/^[\s\S]*google\.visualization\.Query\.setResponse\(/, "")
        .replace(/\);$/, "");
      const json: SheetData = JSON.parse(text);

      const headerRow = json.table.cols.map((c) =>
        c.label ? String(c.label).trim() : ""
      );

      const rows: Row[] = json.table.rows.map((r) => {
        const obj: Row = {};
        neededCols.forEach((col) => {
          const idx = headerRow.findIndex(
            (h: string) => h.toLowerCase() === col.toLowerCase()
          );
          obj[col] = idx !== -1 && r.c?.[idx]?.v != null ? r.c[idx].v : "";
        });
        return obj;
      });

      // Filter by searched PO
      const filtered = rows.filter((row) =>
        String(row["Production Order"]).toLowerCase().includes(searchText.toLowerCase())
      );

      // Deduplicate rows
      const seen = new Set<string>();
      const uniqueRows = filtered.filter((row) => {
        const key = neededCols.map(col => row[col]).join('|');
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

      setAllRows(rows);
      setFilteredRows(uniqueRows);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchText(event.target.value);
  };

  return (
    <Card sx={{ margin: 4, elevation: 3 }}>
      <CardContent>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
          <TextField
            placeholder="Enter PO number"
            variant="outlined"
            value={searchText}
            onChange={handleSearchChange}
            size="small"
            sx={{ width: '30%' }}
          />
          <Button
            variant="contained"
            color="primary"
            onClick={handleSearchClick}
            sx={{ height: 40 }} // match TextField height
          >
            Search
          </Button>
        </div>

        <div style={{ height: 600, width: '100%', position: 'relative' }}>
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
        </div>
      </CardContent>
    </Card>
  );
}
