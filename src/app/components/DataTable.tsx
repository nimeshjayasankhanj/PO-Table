'use client';

import * as React from 'react';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import TextField from '@mui/material/TextField';

interface Row {
    [key: string]: string | number | null;
}

export default function DataTable() {
    const [searchText, setSearchText] = React.useState('');
    const [allRows, setAllRows] = React.useState<Row[]>([]);
    const [filteredRows, setFilteredRows] = React.useState<Row[]>([]);
    const [dataGridColumns, setDataGridColumns] = React.useState<GridColDef<Row>[]>([]);

    React.useEffect(() => {
        // const fetchData = async () => {
        //     try {
        //         // ✅ Fetch from "ALL Data" tab using gid
        //         const res = await fetch(
        //             'https://docs.google.com/spreadsheets/d/14Nm-abs3wB6tBMXieqMd00Jt7QM8JWPR/gviz/tq?tqx=out:json&gid=1484458301'
        //         );
        //         let text = await res.text();
        //         text = text
        //             .replace(/^[\\s\\S]*google\\.visualization\\.Query\\.setResponse\\(/, '')
        //             .replace(/\\);$/, '');
        //         const json = JSON.parse(text);

        //         // ✅ Extract headers
        //         const headerRow = json.table.cols.map((c: any) =>
        //             c.label ? String(c.label).trim() : ''
        //         );

        //         // ✅ Only needed columns
        //         const neededCols = ['Size', 'Work Center', 'Shift', 'Color', 'Style'];

        //         // ✅ Build rows
        //         const rows: Row[] = json.table.rows.map((r: any) => {
        //             const obj: Row = {};
        //             neededCols.forEach((col) => {
        //                 const idx = headerRow.findIndex(
        //                     (h: string) => h.toLowerCase() === col.toLowerCase()
        //                 );
        //                 obj[col] = idx !== -1 && r.c?.[idx]?.v != null ? r.c[idx].v : '';
        //             });
        //             return obj;
        //         });

        //         // ✅ DataGrid columns
        //         const gridCols: GridColDef<Row>[] = neededCols.map((col) => ({
        //             field: col,
        //             headerName: col,
        //             flex: 1,
        //         }));

        //         setAllRows(rows);
        //         setFilteredRows(rows);
        //         setDataGridColumns(gridCols);
        //     } catch (error) {
        //         console.error('Error fetching data:', error);
        //     }
        // };

        // fetchData();
    }, []);

    React.useEffect(() => {
        const newFilteredRows = allRows.filter((row) =>
            Object.values(row).some((value) =>
                String(value).toLowerCase().includes(searchText.toLowerCase())
            )
        );
        setFilteredRows(newFilteredRows);
    }, [searchText, allRows]);

    return (
        <Card sx={{ margin: 4, elevation: 3 }}>
            <CardContent>
                <TextField
                    label="Search"
                    variant="outlined"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    sx={{ mb: 2, width: '30%' }}
                />
                {/* ✅ Auto height, no pagination */}
                {/* <div style={{ width: '100%' }}>
                    <DataGrid
                        autoHeight
                        disablePagination
                        rows={filteredRows.map((row, index) => ({ id: index, ...row }))}
                        columns={dataGridColumns}
                        checkboxSelection
                        sx={{ border: 0 }}
                    />
                </div> */}
            </CardContent>
        </Card>
    );
}
