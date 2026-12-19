import { readFile, writeFile } from 'node:fs/promises';
import { format, resolveConfig } from 'prettier';
import ts from 'typescript';
import { precachePaths } from '../src/utils/datasetRegistry.ts';

// Keep the classic worker self-contained. Only replace its ASSETS array.
const path = 'public/sw.js';
const source = await readFile(path, 'utf8');
const worker = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
const assets = worker.statements
  .filter(ts.isVariableStatement)
  .flatMap((s) => s.declarationList.declarations)
  .find((d) => d.name.getText(worker) === 'ASSETS')?.initializer;
if (!assets || !ts.isArrayLiteralExpression(assets)) throw Error('Missing ASSETS array in ' + path);
const shell = assets.elements
  .map((element) => {
    if (!ts.isStringLiteral(element)) throw Error('Expected literal worker asset');
    return element.text;
  })
  .filter((asset) => !asset.startsWith('./data/'));
const next = [...shell, ...precachePaths.map((file) => './data/' + file)];
const output = source.slice(0, assets.getStart(worker)) + JSON.stringify(next) + source.slice(assets.end);
await writeFile(path, await format(output, { ...(await resolveConfig(path)), filepath: path }));
