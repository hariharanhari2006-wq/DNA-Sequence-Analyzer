"use strict";
const $ = (id) => document.getElementById(id);


/* Clean DNA sequence */
function cleanDNA(value) {
    return String(value || "")
        .replace(/[\s\d]/g, "")
        .toUpperCase();
}


/* Validate DNA */
function validDNA(sequence) {
    return /^[ATGC]+$/.test(sequence);
}


/* Escape HTML */
function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


/* Display HTML result */
function showResult(id, html) {
    const element = $(id);

    if (element) {
        element.innerHTML = html;
    }
}


/* Format sequence */
function formatSequence(sequence, width = 60) {

    let output = "";

    for (let i = 0; i < sequence.length; i += width) {
        output += sequence.substring(i, i + width) + "\n";
    }

    return output;
}


/* Download file */
function downloadFile(
    content,
    filename,
    type = "text/plain"
) {

    const blob = new Blob(
        [content],
        { type: type }
    );

    const url =
        URL.createObjectURL(blob);

    const link =
        document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);
}


/* =========================================================
   GENETIC CODE
   ========================================================= */

const geneticCode = {

    TTT: "F",
    TTC: "F",
    TTA: "L",
    TTG: "L",

    TCT: "S",
    TCC: "S",
    TCA: "S",
    TCG: "S",

    TAT: "Y",
    TAC: "Y",

    TAA: "*",
    TAG: "*",

    TGT: "C",
    TGC: "C",

    TGA: "*",
    TGG: "W",

    CTT: "L",
    CTC: "L",
    CTA: "L",
    CTG: "L",

    CCT: "P",
    CCC: "P",
    CCA: "P",
    CCG: "P",

    CAT: "H",
    CAC: "H",

    CAA: "Q",
    CAG: "Q",

    CGT: "R",
    CGC: "R",
    CGA: "R",
    CGG: "R",

    ATT: "I",
    ATC: "I",
    ATA: "I",

    ATG: "M",

    ACT: "T",
    ACC: "T",
    ACA: "T",
    ACG: "T",

    AAT: "N",
    AAC: "N",

    AAA: "K",
    AAG: "K",

    AGT: "S",
    AGC: "S",

    AGA: "R",
    AGG: "R",

    GTT: "V",
    GTC: "V",
    GTA: "V",
    GTG: "V",

    GCT: "A",
    GCC: "A",
    GCA: "A",
    GCG: "A",

    GAT: "D",
    GAC: "D",

    GAA: "E",
    GAG: "E",

    GGT: "G",
    GGC: "G",
    GGA: "G",
    GGG: "G"
};


/* =========================================================
   DNA REVERSE COMPLEMENT
   ========================================================= */

function reverseComplement(dna) {

    const complement = {
        A: "T",
        T: "A",
        G: "C",
        C: "G"
    };

    let result = "";

    for (const base of dna) {
        result += complement[base];
    }

    return result
        .split("")
        .reverse()
        .join("");
}


/* =========================================================
   DNA → RNA
   Coding-strand convention:
   A → A
   T → U
   G → G
   C → C
   ========================================================= */

function transcribeDNA(dna) {

    return dna.replace(/T/g, "U");
}


/* =========================================================
   TRANSLATION
   ========================================================= */

function translateFrame(
    sequence,
    frame,
    stopAtStop = false
) {

    let protein = "";

    for (
        let i = frame;
        i <= sequence.length - 3;
        i += 3
    ) {

        const codon =
            sequence.substring(i, i + 3);

        const aminoAcid =
            geneticCode[codon];

        if (!aminoAcid) {
            continue;
        }

        if (
            aminoAcid === "*" &&
            stopAtStop
        ) {
            break;
        }

        protein += aminoAcid;
    }

    return protein;
}


/* =========================================================
   SIX FRAME TRANSLATION
   ========================================================= */

function getSixFrameTranslations(dna) {

    const reverse =
        reverseComplement(dna);

    return {

        "+1": translateFrame(dna, 0),
        "+2": translateFrame(dna, 1),
        "+3": translateFrame(dna, 2),

        "-1": translateFrame(reverse, 0),
        "-2": translateFrame(reverse, 1),
        "-3": translateFrame(reverse, 2)

    };
}


/* =========================================================
   ORF DETECTION
   ========================================================= */

function findORFs(dna) {

    const orfs = [];

    for (
        let i = 0;
        i <= dna.length - 3;
        i++
    ) {

        if (
            dna.substring(i, i + 3) !== "ATG"
        ) {
            continue;
        }

        let protein = "";

        for (
            let j = i;
            j <= dna.length - 3;
            j += 3
        ) {

            const codon =
                dna.substring(j, j + 3);

            if (
                codon === "TAA" ||
                codon === "TAG" ||
                codon === "TGA"
            ) {

                if (protein.length > 0) {

                    orfs.push({

                        start: i + 1,

                        end: j + 3,

                        length: j + 3 - i,

                        protein: protein

                    });
                }

                break;
            }

            if (geneticCode[codon]) {
                protein += geneticCode[codon];
            }
        }
    }

    return orfs;
}


/* =========================================================
   NUCLEOTIDE BAR
   ========================================================= */

function updateBar(
    barID,
    percentID,
    value
) {

    const bar = $(barID);
    const percent = $(percentID);

    if (bar) {
        bar.style.width =
            Math.max(0, Math.min(100, value)) + "%";
    }

    if (percent) {
        percent.textContent =
            value.toFixed(2) + "%";
    }
}


/* =========================================================
   MAIN DNA ANALYSIS
   ========================================================= */

function analyzeDNA() {

    const input =
        $("dnaSequence");

    let dna =
        cleanDNA(input?.value);

    if (!dna) {

        showResult(
            "result",
            "<div class='warning'>⚠️ Please enter a DNA sequence.</div>"
        );

        return;
    }


    if (!validDNA(dna)) {

        showResult(
            "result",
            "<div class='error'>❌ Invalid DNA sequence. Use only A, T, G and C.</div>"
        );

        return;
    }


    /* Put cleaned sequence back */
    if (input) {
        input.value = dna;
    }


    /* Nucleotide counts */

    const A =
        (dna.match(/A/g) || []).length;

    const T =
        (dna.match(/T/g) || []).length;

    const G =
        (dna.match(/G/g) || []).length;

    const C =
        (dna.match(/C/g) || []).length;


    const length =
        dna.length;


    /* Percentages */

    const percentA =
        (A / length) * 100;

    const percentT =
        (T / length) * 100;

    const percentG =
        (G / length) * 100;

    const percentC =
        (C / length) * 100;


    /* GC / AT */

    const GC =
        ((G + C) / length) * 100;

    const AT =
        ((A + T) / length) * 100;


    /* GC Skew */

    const gcSkew =
        (G + C) === 0
            ? 0
            : (G - C) / (G + C);


    /* Reverse complement */

    const reverse =
        reverseComplement(dna);


    /* RNA */

    const rna =
        transcribeDNA(dna);


    /* Protein */

    const protein =
        translateFrame(
            dna,
            0,
            true
        );


    /* Six frames */

    const sixFrames =
        getSixFrameTranslations(dna);


    /* ORFs */

    const orfs =
        findORFs(dna);


    /* ORF HTML */

    let orfHTML = "";

    if (orfs.length === 0) {

        orfHTML =
            "<p>No complete ORF found.</p>";

    } else {

        orfs.forEach(
            (orf, index) => {

                orfHTML += `

                    <div class="blast-result">

                        <h4>
                            ORF ${index + 1}
                        </h4>

                        <p>
                            <strong>
                                Start Position:
                            </strong>
                            ${orf.start}
                        </p>

                        <p>
                            <strong>
                                End Position:
                            </strong>
                            ${orf.end}
                        </p>

                        <p>
                            <strong>
                                ORF Length:
                            </strong>
                            ${orf.length} bp
                        </p>

                        <p>
                            <strong>
                                Protein:
                            </strong>
                        </p>

                        <pre>${escapeHTML(
                            orf.protein
                        )}</pre>

                    </div>

                `;
            }
        );
    }


    /* Result */

    showResult(
        "result",

        `

        <h3>🧬 Sequence Analysis</h3>

        <p>
            <strong>Sequence Length:</strong>
            ${length} bp
        </p>

        <p>
            <strong>A:</strong> ${A}
        </p>

        <p>
            <strong>T:</strong> ${T}
        </p>

        <p>
            <strong>G:</strong> ${G}
        </p>

        <p>
            <strong>C:</strong> ${C}
        </p>

        <hr>

        <p>
            <strong>GC Content:</strong>
            ${GC.toFixed(2)}%
        </p>

        <p>
            <strong>AT Content:</strong>
            ${AT.toFixed(2)}%
        </p>

        <p>
            <strong>GC Skew:</strong>
            ${gcSkew.toFixed(3)}
        </p>

        <hr>

        <h3>🔄 Reverse Complement</h3>

        <pre>${escapeHTML(reverse)}</pre>

        <hr>

        <h3>🧬 RNA Sequence</h3>

        <pre>${escapeHTML(rna)}</pre>

        <hr>

        <h3>🧬 Protein Sequence (+1)</h3>

        <pre>${
            escapeHTML(
                protein ||
                "No amino acids translated"
            )
        }</pre>

        <hr>

        <h3>🔬 Six-Frame Translation</h3>

        <p>
            <strong>Frame +1:</strong>
            ${escapeHTML(sixFrames["+1"])}
        </p>

        <p>
            <strong>Frame +2:</strong>
            ${escapeHTML(sixFrames["+2"])}
        </p>

        <p>
            <strong>Frame +3:</strong>
            ${escapeHTML(sixFrames["+3"])}
        </p>

        <p>
            <strong>Frame -1:</strong>
            ${escapeHTML(sixFrames["-1"])}
        </p>

        <p>
            <strong>Frame -2:</strong>
            ${escapeHTML(sixFrames["-2"])}
        </p>

        <p>
            <strong>Frame -3:</strong>
            ${escapeHTML(sixFrames["-3"])}
        </p>

        <hr>

        <h3>🧬 Open Reading Frames (ORFs)</h3>

        ${orfHTML}

        `
    );


    /* Update bars */

    updateBar(
        "barA",
        "percentA",
        percentA
    );

    updateBar(
        "barT",
        "percentT",
        percentT
    );

    updateBar(
        "barG",
        "percentG",
        percentG
    );

    updateBar(
        "barC",
        "percentC",
        percentC
    );
}


/* =========================================================
   FASTA FILE READER
   ========================================================= */

function readFASTA(event) {

    const file =
        event.target.files?.[0];

    if (!file) {
        return;
    }


    const reader =
        new FileReader();


    reader.onload =
        function (e) {

            const fasta =
                String(
                    e.target.result || ""
                ).trim();


            if (!fasta) {

                showResult(
                    "fastaInfo",
                    "<div class='error'>❌ FASTA file is empty.</div>"
                );

                return;
            }


            const lines =
                fasta.split(/\r?\n/);


            let header = "";


            if (
                lines[0] &&
                lines[0]
                    .trim()
                    .startsWith(">")
            ) {

                header =
                    lines[0]
                        .trim()
                        .substring(1)
                        .trim();
            }


            const sequence =
                lines
                    .filter(
                        line =>
                            !line
                                .trim()
                                .startsWith(">")
                    )
                    .join("")
                    .replace(/\s/g, "")
                    .toUpperCase();


            if (!sequence) {

                showResult(
                    "fastaInfo",
                    "<div class='error'>❌ No sequence found in FASTA file.</div>"
                );

                return;
            }


            const dnaInput =
                $("dnaSequence");


            if (dnaInput) {
                dnaInput.value =
                    sequence;
            }


            showResult(
                "fastaInfo",

                `

                <strong>FASTA ID:</strong>
                ${escapeHTML(
                    header ||
                    "No header found"
                )}

                <br>

                <strong>Sequence Length:</strong>
                ${sequence.length} characters

                `
            );


            if (!validDNA(sequence)) {

                showResult(
                    "fastaInfo",

                    `

                    <div class="warning">

                        ⚠️ The FASTA file contains
                        characters other than
                        A, T, G and C.

                        <br><br>

                        Please make sure you are
                        uploading a DNA FASTA sequence.

                    </div>

                    `
                );
            }

        };


    reader.onerror =
        function () {

            showResult(
                "fastaInfo",
                "<div class='error'>❌ Could not read FASTA file.</div>"
            );
        };


    reader.readAsText(file);
}


/* =========================================================
   GLOBAL ALIGNMENT
   NEEDLEMAN-WUNSCH
   ========================================================= */

function alignSequences() {

    const seq1 =
        cleanDNA(
            $("sequence1")?.value
        );

    const seq2 =
        cleanDNA(
            $("sequence2")?.value
        );


    if (!seq1 || !seq2) {

        showResult(
            "alignmentResult",
            "<div class='warning'>⚠️ Please enter both DNA sequences.</div>"
        );

        return;
    }


    if (
        !validDNA(seq1) ||
        !validDNA(seq2)
    ) {

        showResult(
            "alignmentResult",
            "<div class='error'>❌ Use only A, T, G and C.</div>"
        );

        return;
    }


    const match = 1;
    const mismatch = -1;
    const gap = -1;


    const rows =
        seq1.length + 1;

    const cols =
        seq2.length + 1;


    const matrix =
        Array.from(
            { length: rows },
            () => Array(cols).fill(0)
        );


    /* Initialize */

    for (
        let i = 1;
        i < rows;
        i++
    ) {

        matrix[i][0] =
            i * gap;
    }


    for (
        let j = 1;
        j < cols;
        j++
    ) {

        matrix[0][j] =
            j * gap;
    }


    /* Matrix */

    for (
        let i = 1;
        i < rows;
        i++
    ) {

        for (
            let j = 1;
            j < cols;
            j++
        ) {

            const diagonal =
                matrix[i - 1][j - 1] +
                (
                    seq1[i - 1] ===
                    seq2[j - 1]
                        ? match
                        : mismatch
                );


            const up =
                matrix[i - 1][j] +
                gap;


            const left =
                matrix[i][j - 1] +
                gap;


            matrix[i][j] =
                Math.max(
                    diagonal,
                    up,
                    left
                );
        }
    }


    /* Traceback */

    let aligned1 = "";
    let aligned2 = "";

    let i = seq1.length;
    let j = seq2.length;


    while (
        i > 0 ||
        j > 0
    ) {

        if (
            i > 0 &&
            j > 0 &&
            matrix[i][j] ===
            matrix[i - 1][j - 1] +
            (
                seq1[i - 1] ===
                seq2[j - 1]
                    ? match
                    : mismatch
            )
        ) {

            aligned1 =
                seq1[i - 1] +
                aligned1;

            aligned2 =
                seq2[j - 1] +
                aligned2;

            i--;
            j--;

        } else if (
            i > 0 &&
            matrix[i][j] ===
            matrix[i - 1][j] + gap
        ) {

            aligned1 =
                seq1[i - 1] +
                aligned1;

            aligned2 =
                "-" +
                aligned2;

            i--;

        } else {

            aligned1 =
                "-" +
                aligned1;

            aligned2 =
                seq2[j - 1] +
                aligned2;

            j--;
        }
    }


    const matchLine =
        createMatchLine(
            aligned1,
            aligned2
        );


    let matches = 0;


    for (
        let k = 0;
        k < aligned1.length;
        k++
    ) {

        if (
            aligned1[k] ===
            aligned2[k] &&
            aligned1[k] !== "-"
        ) {

            matches++;
        }
    }


    const identity =
        aligned1.length > 0
            ? (
                matches /
                aligned1.length
            ) * 100
            : 0;


    const score =
        matrix[
            seq1.length
        ][
            seq2.length
        ];


    showResult(
        "alignmentResult",

        `

        <h3>
            Needleman-Wunsch Global Alignment
        </h3>

        <pre class="alignment">${escapeHTML(aligned1)}
${escapeHTML(matchLine)}
${escapeHTML(aligned2)}</pre>

        <p>
            <strong>Alignment Score:</strong>
            ${score}
        </p>

        <p>
            <strong>Identity:</strong>
            ${identity.toFixed(2)}%
        </p>

        <p>
            <strong>Matches:</strong>
            ${matches} / ${aligned1.length}
        </p>

        `
    );
}


/* =========================================================
   MATCH LINE
   ========================================================= */

function createMatchLine(a, b) {

    let line = "";

    for (
        let i = 0;
        i < a.length;
        i++
    ) {

        if (
            a[i] === b[i] &&
            a[i] !== "-"
        ) {

            line += "|";

        } else {

            line += " ";
        }
    }

    return line;
}


/* =========================================================
   LOCAL ALIGNMENT
   SMITH-WATERMAN
   ========================================================= */

function localAlignment() {

    const seq1 =
        cleanDNA(
            $("sequence1")?.value
        );

    const seq2 =
        cleanDNA(
            $("sequence2")?.value
        );


    if (!seq1 || !seq2) {

        showResult(
            "localAlignmentResult",
            "<div class='warning'>⚠️ Please enter both DNA sequences.</div>"
        );

        return;
    }


    if (
        !validDNA(seq1) ||
        !validDNA(seq2)
    ) {

        showResult(
            "localAlignmentResult",
            "<div class='error'>❌ Use only A, T, G and C.</div>"
        );

        return;
    }


    const match = 2;
    const mismatch = -1;
    const gap = -1;


    const rows =
        seq1.length + 1;

    const cols =
        seq2.length + 1;


    const matrix =
        Array.from(
            { length: rows },
            () => Array(cols).fill(0)
        );


    let maxScore = 0;
    let maxI = 0;
    let maxJ = 0;


    /* Matrix */

    for (
        let i = 1;
        i < rows;
        i++
    ) {

        for (
            let j = 1;
            j < cols;
            j++
        ) {

            const diagonal =
                matrix[i - 1][j - 1] +
                (
                    seq1[i - 1] ===
                    seq2[j - 1]
                        ? match
                        : mismatch
                );


            const up =
                matrix[i - 1][j] +
                gap;


            const left =
                matrix[i][j - 1] +
                gap;


            matrix[i][j] =
                Math.max(
                    0,
                    diagonal,
                    up,
                    left
                );


            if (
                matrix[i][j] >
                maxScore
            ) {

                maxScore =
                    matrix[i][j];

                maxI = i;
                maxJ = j;
            }
        }
    }


    /* Traceback */

    let aligned1 = "";
    let aligned2 = "";

    let i = maxI;
    let j = maxJ;


    while (
        i > 0 &&
        j > 0 &&
        matrix[i][j] > 0
    ) {

        if (
            matrix[i][j] ===
            matrix[i - 1][j - 1] +
            (
                seq1[i - 1] ===
                seq2[j - 1]
                    ? match
                    : mismatch
            )
        ) {

            aligned1 =
                seq1[i - 1] +
                aligned1;

            aligned2 =
                seq2[j - 1] +
                aligned2;

            i--;
            j--;

        } else if (
            matrix[i][j] ===
            matrix[i - 1][j] + gap
        ) {

            aligned1 =
                seq1[i - 1] +
                aligned1;

            aligned2 =
                "-" +
                aligned2;

            i--;

        } else {

            aligned1 =
                "-" +
                aligned1;

            aligned2 =
                seq2[j - 1] +
                aligned2;

            j--;
        }
    }


    const matchLine =
        createMatchLine(
            aligned1,
            aligned2
        );


    let matches = 0;


    for (
        let k = 0;
        k < aligned1.length;
        k++
    ) {

        if (
            aligned1[k] ===
            aligned2[k] &&
            aligned1[k] !== "-"
        ) {

            matches++;
        }
    }


    const identity =
        aligned1.length > 0
            ? (
                matches /
                aligned1.length
            ) * 100
            : 0;


    showResult(
        "localAlignmentResult",

        `

        <h3>
            Smith-Waterman Local Alignment
        </h3>

        <pre class="alignment">${escapeHTML(aligned1)}
${escapeHTML(matchLine)}
${escapeHTML(aligned2)}</pre>

        <p>
            <strong>
                Local Alignment Score:
            </strong>
            ${maxScore}
        </p>

        <p>
            <strong>Identity:</strong>
            ${identity.toFixed(2)}%
        </p>

        <p>
            <strong>Matches:</strong>
            ${matches} / ${aligned1.length}
        </p>

        `
    );
}


/* =========================================================
   NCBI BLAST
   ========================================================= */

function searchNCBI() {

    const sequence =
        cleanDNA(
            $("searchSequence")?.value
        );


    if (!sequence) {

        showResult(
            "searchResult",
            "<div class='error'>❌ Please enter a DNA sequence.</div>"
        );

        return;
    }


    if (!validDNA(sequence)) {

        showResult(
            "searchResult",
            "<div class='error'>❌ Invalid DNA sequence. Use only A, T, G and C.</div>"
        );

        return;
    }


    if (sequence.length < 10) {

        showResult(
            "searchResult",
            "<div class='warning'>⚠️ Please enter at least 10 bp for a meaningful BLAST search.</div>"
        );

        return;
    }


    const fasta =
        ">BioSeq_Query\n" +
        formatSequence(sequence);


    const blastURL =
        "https://blast.ncbi.nlm.nih.gov/Blast.cgi" +
        "?PROGRAM=blastn" +
        "&PAGE_TYPE=BlastSearch" +
        "&QUERY=" +
        encodeURIComponent(fasta);


    showResult(
        "searchResult",

        `

        <div class="blast-result">

            <h3>
                🧬 NCBI BLASTN Search
            </h3>

            <p>
                Your DNA sequence has been
                validated successfully.
            </p>

            <p>
                <strong>Query Length:</strong>
                ${sequence.length} bp
            </p>

            <p>
                <strong>Database:</strong>
                NCBI Nucleotide Database
            </p>

            <p>
                <strong>Program:</strong>
                BLASTN
            </p>

            <hr>

            <h4>
                Query Sequence
            </h4>

            <pre>${escapeHTML(
                formatSequence(sequence)
            )}</pre>

            <p>
                <a
                    href="${blastURL}"
                    target="_blank"
                    rel="noopener noreferrer">

                    🔎 Open NCBI BLAST

                </a>
            </p>

        </div>

        `
    );
}


/* =========================================================
   DOWNLOAD REPORT
   ========================================================= */

function downloadReport() {

    const result =
        $("result")?.innerText.trim();


    if (
        !result ||
        result ===
        "Results will appear here."
    ) {

        alert(
            "Please analyze a DNA sequence first."
        );

        return;
    }


    const report =

`BIOSEQ ANALYZER
========================================

DNA SEQUENCE ANALYSIS REPORT
========================================

${result}

========================================
Generated by BioSeq Analyzer
`;


    downloadFile(
        report,
        "BioSeq_Analysis_Report.txt"
    );
}


/* =========================================================
   DOWNLOAD FASTA
   ========================================================= */

function downloadFASTA() {

    const dna =
        cleanDNA(
            $("dnaSequence")?.value
        );


    if (!dna) {

        alert(
            "Please enter or analyze a DNA sequence first."
        );

        return;
    }


    if (!validDNA(dna)) {

        alert(
            "Invalid DNA sequence. Use only A, T, G and C."
        );

        return;
    }


    const fasta =
        ">BioSeq_Analyzer_Sequence\n" +
        formatSequence(dna);


    downloadFile(
        fasta,
        "BioSeq_Sequence.fasta"
    );
}


/* =========================================================
   PDB AMINO ACID CODES
   ========================================================= */

const aminoAcidCodes = {

    ALA: "A",
    ARG: "R",
    ASN: "N",
    ASP: "D",
    CYS: "C",

    GLN: "Q",
    GLU: "E",
    GLY: "G",
    HIS: "H",
    ILE: "I",

    LEU: "L",
    LYS: "K",
    MET: "M",
    PHE: "F",
    PRO: "P",

    SER: "S",
    THR: "T",
    TRP: "W",
    TYR: "Y",
    VAL: "V"
};


/* =========================================================
   UPLOAD PDB FILE
   ========================================================= */

function extractUploadedPDB() {

    const file =
        $("pdbFile")?.files?.[0];


    if (!file) {

        showResult(
            "pdbResult",
            "<div class='error'>❌ Please select a PDB file.</div>"
        );

        return;
    }


    const reader =
        new FileReader();


    reader.onload =
        function (event) {

            extractPDBText(
                event.target.result,
                file.name
            );
        };


    reader.onerror =
        function () {

            showResult(
                "pdbResult",
                "<div class='error'>❌ Could not read the PDB file.</div>"
            );
        };


    reader.readAsText(file);
}


/* =========================================================
   DOWNLOAD PDB FROM RCSB
   ========================================================= */

async function downloadPDBByID() {

    const input =
        $("pdbId");

    const status =
        $("pdbDownloadStatus");


    if (!input) {
        return;
    }


    const pdbID =
        input.value
            .trim()
            .toUpperCase();


    if (
        !/^[A-Z0-9]{4}$/.test(pdbID)
    ) {

        if (status) {

            status.textContent =
                "❌ Enter a valid 4-character PDB ID.";
        }

        return;
    }


    if (status) {

        status.textContent =
            "⏳ Downloading PDB structure...";
    }


    try {

        const url =
            "https://files.rcsb.org/download/" +
            encodeURIComponent(pdbID) +
            ".pdb";


        const response =
            await fetch(url);


        if (!response.ok) {

            throw new Error(
                "PDB structure not found"
            );
        }


        const pdbText =
            await response.text();


        if (
            !pdbText ||
            !pdbText.includes("ATOM")
        ) {

            throw new Error(
                "No ATOM records found"
            );
        }


        if (status) {

            status.textContent =
                "✅ PDB structure downloaded successfully.";
        }


        extractPDBText(
            pdbText,
            pdbID + ".pdb"
        );


        downloadFile(
            pdbText,
            pdbID + ".pdb",
            "chemical/x-pdb"
        );

    }

    catch (error) {

        console.error(
            "PDB download error:",
            error
        );


        if (status) {

            status.textContent =
                "❌ Could not download PDB structure.";
        }


        showResult(
            "pdbResult",

            `

            <div class="error">

                ❌ PDB ID could not be downloaded.

                <br><br>

                You can also download the
                PDB file manually and use
                <strong>Upload PDB File</strong>.

            </div>

            `
        );
    }
}


/* =========================================================
   PDB TEXT EXTRACTION
   ========================================================= */

function extractPDBText(
    pdbText,
    fileName
) {

    const chains = {};

    const lines =
        String(pdbText)
            .split(/\r?\n/);


    let title = "";
    let experiment = "";
    let resolution = "";


    /* -----------------------------------------
       PDB INFORMATION
       ----------------------------------------- */

    for (const line of lines) {

        if (
            line.startsWith("TITLE")
        ) {

            title +=
                line
                    .substring(10)
                    .trim() +
                " ";
        }


        if (
            line.startsWith("EXPDTA")
        ) {

            experiment +=
                line
                    .substring(10)
                    .trim() +
                " ";
        }


        if (
            line.startsWith("REMARK   2") &&
            line.includes("RESOLUTION.")
        ) {

            const match =
                line.match(
                    /RESOLUTION\.\s+([0-9.]+)\s+ANGSTROMS/i
                );


            if (match) {

                resolution =
                    match[1] +
                    " Å";
            }
        }
    }


    /* -----------------------------------------
       ATOM RECORDS
       ----------------------------------------- */

    for (const line of lines) {

        if (
            !line.startsWith("ATOM")
        ) {
            continue;
        }


        if (line.length < 26) {
            continue;
        }


        const residueName =
            line
                .substring(17, 20)
                .trim();


        const chainID =
            line
                .substring(21, 22)
                .trim() ||
            "A";


        const residueNumber =
            line
                .substring(22, 26)
                .trim();


        const insertionCode =
            line
                .substring(26, 27)
                .trim();


        if (
            !aminoAcidCodes[
                residueName
            ]
        ) {
            continue;
        }


        if (!chains[chainID]) {

            chains[chainID] = [];
        }


        const residueKey =
            residueNumber +
            insertionCode;


        const exists =
            chains[chainID].some(
                residue =>
                    residue.key ===
                    residueKey
            );


        if (!exists) {

            chains[chainID].push({

                key: residueKey,

                code:
                    aminoAcidCodes[
                        residueName
                    ]

            });
        }
    }


    const chainIDs =
        Object.keys(chains);


    /* -----------------------------------------
       NO PROTEIN FOUND
       ----------------------------------------- */

    if (
        chainIDs.length === 0
    ) {

        showResult(
            "pdbInfo",
            ""
        );


        showResult(
            "pdbResult",

            `

            <div class="error">

                ❌ No standard protein
                sequence was found.

            </div>

            `
        );


        if ($("chainSelection")) {
            $("chainSelection").innerHTML = "";
        }


        if ($("compositionResult")) {
            $("compositionResult").innerHTML = "";
        }


        return;
    }


    /* Clear previous composition */

    if ($("compositionResult")) {

        $("compositionResult").innerHTML =
            "";
    }


    /* -----------------------------------------
       CREATE FASTA
       ----------------------------------------- */

    let fastaOutput = "";


    chainIDs.forEach(
        function (chainID) {

            const sequence =
                chains[chainID]
                    .map(
                        residue =>
                            residue.code
                    )
                    .join("");


            fastaOutput +=
                ">PDB_" +
                fileName +
                "_Chain_" +
                chainID +
                "\n" +
                formatSequence(
                    sequence
                ) +
                "\n";


            showAminoAcidComposition(
                sequence,
                chainID
            );
        }
    );


    /* -----------------------------------------
       PDB INFORMATION
       ----------------------------------------- */

    showResult(
        "pdbInfo",

        `

        <div class="success">

            <strong>
                Structure:
            </strong>

            ${escapeHTML(fileName)}

            <br>

            <strong>
                Chains:
            </strong>

            ${chainIDs.length}

            ${
                title
                    ? `
                    <br>
                    <strong>
                        Title:
                    </strong>
                    ${escapeHTML(
                        title.trim()
                    )}
                    `
                    : ""
            }

            ${
                experiment
                    ? `
                    <br>
                    <strong>
                        Experimental Method:
                    </strong>
                    ${escapeHTML(
                        experiment.trim()
                    )}
                    `
                    : ""
            }

            ${
                resolution
                    ? `
                    <br>
                    <strong>
                        Resolution:
                    </strong>
                    ${escapeHTML(
                        resolution
                    )}
                    `
                    : ""
            }

        </div>

        `
    );


    /* -----------------------------------------
       FASTA RESULT
       ----------------------------------------- */

    showResult(
        "pdbResult",

        `

        <h3>
            🧬 Protein FASTA Extracted
        </h3>

        <pre>${escapeHTML(
            fastaOutput
        )}</pre>

        <p>
            <strong>
                Chains found:
            </strong>
            ${chainIDs.length}
        </p>

        `
    );


    /* -----------------------------------------
       CHAIN SELECTION
       ----------------------------------------- */

    let options = `

        <h3>
            Available Chains
        </h3>

        <select id="chainSelect">

            <option value="ALL">
                All Chains
            </option>

    `;


    chainIDs.forEach(
        function (chainID) {

            options += `

                <option value="${escapeHTML(
                    chainID
                )}">

                    Chain ${escapeHTML(
                        chainID
                    )}

                </option>

            `;
        }
    );


    options += `

        </select>

        <button
            id="exportChainButton"
            type="button">

            🧬 Export Selected FASTA

        </button>

    `;


    if ($("chainSelection")) {

        $("chainSelection").innerHTML =
            options;
    }


    const exportButton =
        $("exportChainButton");


    if (exportButton) {

        exportButton.onclick =
            function () {

                exportSelectedChain(
                    chains,
                    chainIDs,
                    fileName
                );
            };
    }
}


/* =========================================================
   EXPORT SELECTED PDB CHAIN
   ========================================================= */

function exportSelectedChain(
    chains,
    chainIDs,
    fileName
) {

    const select =
        $("chainSelect");


    if (!select) {
        return;
    }


    const selected =
        select.value;


    const selectedChains =
        selected === "ALL"
            ? chainIDs
            : [selected];


    let fasta = "";


    selectedChains.forEach(
        function (chainID) {

            const sequence =
                chains[chainID]
                    .map(
                        residue =>
                            residue.code
                    )
                    .join("");


            fasta +=
                ">PDB_" +
                fileName +
                "_Chain_" +
                chainID +
                "\n" +
                formatSequence(
                    sequence
                ) +
                "\n";
        }
    );


    downloadFile(
        fasta,
        "PDB_" +
        fileName +
        "_Chain_" +
        selected +
        ".fasta"
    );
}


/* =========================================================
   AMINO ACID COMPOSITION
   ========================================================= */

function showAminoAcidComposition(
    sequence,
    chainID
) {

    const aminoAcids =
        "ARNDCQEGHILKMFPSTWYV";


    const counts = {};


    for (
        const aminoAcid of aminoAcids
    ) {

        counts[aminoAcid] = 0;
    }


    for (
        const aminoAcid of sequence
    ) {

        if (
            Object.prototype.hasOwnProperty.call(
                counts,
                aminoAcid
            )
        ) {

            counts[aminoAcid]++;
        }
    }


    let html = `

        <div class="composition-card">

            <h3>
                🧬 Chain
                ${escapeHTML(chainID)}
                Amino Acid Composition
            </h3>

            <p>

                <strong>
                    Sequence Length:
                </strong>

                ${sequence.length}
                amino acids

            </p>

            <table>

                <thead>

                    <tr>

                        <th>
                            Amino Acid
                        </th>

                        <th>
                            Count
                        </th>

                        <th>
                            Percentage
                        </th>

                    </tr>

                </thead>

                <tbody>

    `;


    for (
        const aminoAcid of aminoAcids
    ) {

        const percentage =
            sequence.length > 0
                ? (
                    counts[aminoAcid] /
                    sequence.length
                ) * 100
                : 0;


        html += `

            <tr>

                <td>
                    ${aminoAcid}
                </td>

                <td>
                    ${counts[aminoAcid]}
                </td>

                <td>
                    ${percentage.toFixed(2)}%
                </td>

            </tr>

        `;
    }


    html += `

                </tbody>

            </table>

        </div>

    `;


    const result =
        $("compositionResult");


    if (result) {

        result.insertAdjacentHTML(
            "beforeend",
            html
        );
    }
}


/* =========================================================
   TAB NAVIGATION
   ========================================================= */

function showSection(
    sectionId,
    button
) {

    const sections =
        document.querySelectorAll(
            ".app-section"
        );


    sections.forEach(
        function (section) {

            section.style.display =
                "none";
        }
    );


    const selectedSection =
        $(sectionId);


    if (selectedSection) {

        selectedSection.style.display =
            "block";
    }


    const buttons =
        document.querySelectorAll(
            ".nav-button"
        );


    buttons.forEach(
        function (btn) {

            btn.classList.remove(
                "active"
            );
        }
    );


    if (button) {

        button.classList.add(
            "active"
        );
    }
}


/* =========================================================
   INITIALIZE APPLICATION
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {


        /* -----------------------------------------
           FASTA UPLOAD
           ----------------------------------------- */

        const fastaFile =
            $("fastaFile");


        if (fastaFile) {

            fastaFile.addEventListener(
                "change",
                readFASTA
            );
        }


        /* -----------------------------------------
           DNA ANALYSIS
           ----------------------------------------- */

        const analyzeButton =
            $("analyzeButton");


        if (analyzeButton) {

            analyzeButton.addEventListener(
                "click",
                analyzeDNA
            );
        }


        /* -----------------------------------------
           GLOBAL ALIGNMENT
           ----------------------------------------- */

        const alignButton =
            $("alignButton");


        if (alignButton) {

            alignButton.addEventListener(
                "click",
                alignSequences
            );
        }


        /* -----------------------------------------
           LOCAL ALIGNMENT
           ----------------------------------------- */

        const localAlignButton =
            $("localAlignButton");


        if (localAlignButton) {

            localAlignButton.addEventListener(
                "click",
                localAlignment
            );
        }


        /* -----------------------------------------
           NCBI BLAST
           ----------------------------------------- */

        const searchButton =
            $("searchButton");


        if (searchButton) {

            searchButton.addEventListener(
                "click",
                searchNCBI
            );
        }


        /* -----------------------------------------
           DOWNLOAD REPORT
           ----------------------------------------- */

        const reportButton =
            $("downloadReportButton");


        if (reportButton) {

            reportButton.addEventListener(
                "click",
                downloadReport
            );
        }


        /* -----------------------------------------
           DOWNLOAD FASTA
           ----------------------------------------- */

        const fastaDownloadButton =
            $("downloadFastaButton");


        if (fastaDownloadButton) {

            fastaDownloadButton.addEventListener(
                "click",
                downloadFASTA
            );
        }


        /* -----------------------------------------
           PDB FILE UPLOAD
           ----------------------------------------- */

        const pdbFile =
            $("pdbFile");

        const extractPdbButton =
            $("extractPdbButton");


        if (
            pdbFile &&
            extractPdbButton
        ) {

            extractPdbButton.addEventListener(
                "click",
                extractUploadedPDB
            );
        }


        /* -----------------------------------------
           PDB ID DOWNLOAD
           ----------------------------------------- */

        const downloadPdbButton =
            $("downloadPdbButton");


        if (downloadPdbButton) {

            downloadPdbButton.addEventListener(
                "click",
                downloadPDBByID
            );
        }


        /* -----------------------------------------
           PDB ID INPUT
           ----------------------------------------- */

        const pdbId =
            $("pdbId");


        if (pdbId) {

            pdbId.addEventListener(
                "input",
                function () {

                    pdbId.value =
                        pdbId.value
                            .toUpperCase()
                            .replace(
                                /[^A-Z0-9]/g,
                                ""
                            )
                            .substring(0, 4);
                }
            );
        }


        /* -----------------------------------------
           INITIAL TAB
           ----------------------------------------- */

        document
            .querySelectorAll(
                ".app-section"
            )
            .forEach(
                function (section) {

                    section.style.display =
                        "none";
                }
            );


        const analyzer =
            $("analyzerSection");


        if (analyzer) {

            analyzer.style.display =
                "block";
        }


        /* -----------------------------------------
           FIRST NAVIGATION BUTTON
           ----------------------------------------- */

        const firstButton =
            document.querySelector(
                ".nav-button"
            );


        if (firstButton) {

            firstButton.classList.add(
                "active"
            );
        }

    }
);