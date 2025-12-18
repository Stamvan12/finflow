export interface ReceiptData {
    amount?: number;
    date?: string;
    merchant?: string;
}

export function parseReceiptText(text: string): ReceiptData {
    const lines = text.split('\n');
    const data: ReceiptData = {};

    // Clean text
    const cleanedText = text.toLowerCase();

    // 1. Extract Amount
    // Look for "Total", "Jumlah", "Grand Total" followed by numbers
    // Or just find the largest number that looks like a price (relying on regex heuristics)

    // Regex for currency: matches 50.000, 50,000, 50000
    // Exclude strict dates like 2023 or phone numbers if possible
    const priceRegex = /Rp\.?\s?([0-9]{1,3}[.,]?[0-9]{3}[.,]?[0-9]*)|([0-9]{1,3}[.,][0-9]{3})/gi;
    // This is tricky. Let's try to find lines with "Total" first.

    let bestAmountCandidate = 0;

    // Strategy A: Explicit "Total" line
    const totalLineRegex = /(total|jumlah|tagihan|bayar|amount)/i;

    for (const line of lines) {
        if (totalLineRegex.test(line)) {
            // Extract numbers from this line
            const numbers = extractNumbers(line);
            if (numbers.length > 0) {
                // usually the last number in "Total .... 50.000" is the amount
                const val = numbers[numbers.length - 1];
                if (val > bestAmountCandidate) bestAmountCandidate = val;
            }
        }
    }

    // Strategy B: If no total found, look for largest Number in the bottom half of the text
    if (bestAmountCandidate === 0) {
        const allNumbers = extractNumbers(text);
        // filter out likely years (2020-2030) or small quantities (1-10)
        const candidates = allNumbers.filter(n => n > 100 && n < 100000000 && ![2023, 2024, 2025].includes(n));
        if (candidates.length > 0) {
            bestAmountCandidate = Math.max(...candidates);
        }
    }

    if (bestAmountCandidate > 0) {
        data.amount = bestAmountCandidate;
    }

    // 2. Extract Date
    // Match dd/mm/yyyy, dd-mm-yyyy, yyyy-mm-dd
    const dateRegex = /(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2,4})|(\d{4})[/\-.](\d{1,2})[/\-.](\d{1,2})/;
    const dateMatch = text.match(dateRegex);

    if (dateMatch) {
        try {
            // Need to parse correctly based on groups
            // simple approach: try to constructs date
            // dateMatch[0] is the full string
            const dateStr = dateMatch[0].replace(/[.]/g, '-').replace(/[/]/g, '-');
            // simplistic standardizer
            const parts = dateStr.split('-');
            if (parts.length === 3) {
                // rough heuristic: if first part is 4 digits -> YYYY-MM-DD
                // if last part is 4 digits -> DD-MM-YYYY
                let d = new Date();
                if (parts[0].length === 4) {
                    d = new Date(`${parts[0]}-${parts[1]}-${parts[2]}`);
                } else {
                    // assume DD-MM-YYYY
                    d = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
                }

                if (!isNaN(d.getTime())) {
                    data.date = d.toISOString().split('T')[0];
                }
            }
        } catch (e) {
            console.warn('Date parse error', e);
        }
    }

    // Default to today if no date found
    if (!data.date) {
        data.date = new Date().toISOString().split('T')[0];
    }

    // 3. Merchant (First non-empty line usually)
    const nonEmptyLines = lines.filter(l => l.trim().length > 3);
    if (nonEmptyLines.length > 0) {
        data.merchant = nonEmptyLines[0].substring(0, 30); // truncate
    }

    return data;
}

function extractNumbers(text: string): number[] {
    // matches 10.000, 10,000, 10000
    // remove 'Rp' or non-digit chars that are not separators
    const matches = text.match(/\d+[.,\d]+/g);
    if (!matches) return [];

    return matches.map(m => {
        // clean punctuation
        // Indonesia uses dot for thousands (10.000) and comma for decimals (0,5)
        // English uses comma for thousands (10,000) and dot for decimals (0.5)
        // It's ambiguous. Let's assume Indonesia locale for this app context.
        // 10.000 -> 10000. 10,500 -> 10.5

        // Remove dots (thousands separator in ID)
        let clean = m.replace(/\./g, '');
        // Replace comma with dot (decimal separator in ID to JS float)
        clean = clean.replace(/,/g, '.');

        return parseFloat(clean);
    }).filter(n => !isNaN(n));
}
