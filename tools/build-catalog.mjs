#!/usr/bin/env node
/**
 * Build catalog.json and release-assets.json from sources/*.json.
 * No external dependencies: only Node.js built-ins.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const release = JSON.parse(readFileSync(path.join(ROOT, 'release.json'), 'utf8'));
const baseUrl = String(process.env.RELEASE_BASE_URL || release.baseUrl || '').replace(/\/?$/, '/');
const tag = process.env.RELEASE_TAG || release.releaseTag;
const repository = process.env.RELEASE_REPOSITORY || release.repository;
const defaultBranch = release.defaultBranch || 'main';

if (!baseUrl || !repository || !tag) throw new Error('release.json 缺少 repository / releaseTag / baseUrl。');

function assetUrl(assetName) {
  return `${baseUrl}${encodeURIComponent(assetName)}`;
}

function encodedPath(rel) {
  return rel.split('/').map(encodeURIComponent).join('/');
}

/** Mirrors for a repository file, used when GitHub cannot be reached directly. */
function fileMirrors(rel) {
  return [
    `https://ghproxy.net/${rawFileUrl(rel)}`,
    `https://cdn.jsdelivr.net/gh/${repository}@${defaultBranch}/${encodedPath(rel)}`,
    rawFileUrl(rel),
  ];
}

function rawFileUrl(rel) {
  return `https://raw.githubusercontent.com/${repository}/${defaultBranch}/${encodedPath(rel)}`;
}

function fileFor(rel) {
  const full = path.resolve(ROOT, rel);
  if (!full.startsWith(ROOT + path.sep)) throw new Error(`路径越界：${rel}`);
  if (!existsSync(full)) throw new Error(`找不到文件：${rel}`);
  return full;
}

function sha256(file) {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

function urlForAsset(rel, assetName) {
  const full = fileFor(rel);
  return { rel, full, assetName, url: assetUrl(assetName), bytes: statSync(full).size, sha256: sha256(full) };
}

const assetMap = new Map();
function registerAsset(rel, assetName) {
  const info = urlForAsset(rel, assetName);
  assetMap.set(info.assetName, info);
  return info;
}

const categoriesDir = path.join(ROOT, 'categories');
const categories = [];
const categoryIds = new Set();
if (existsSync(categoriesDir)) {
  for (const filename of readdirSync(categoriesDir).filter((name) => name.endsWith('.json')).sort()) {
    const category = JSON.parse(readFileSync(path.join(categoriesDir, filename), 'utf8'));
    if (!category?.id) throw new Error(`${filename}: 缺少大类 id`);
    if (categoryIds.has(category.id)) throw new Error(`大类 id 重复：${category.id}`);
    const hasName = typeof category.name === 'string'
      ? category.name.trim()
      : category.name && typeof category.name === 'object' && Object.values(category.name).some((value) => typeof value === 'string' && value.trim());
    if (!hasName) throw new Error(`${filename}: 缺少大类名称`);
    categoryIds.add(category.id);
    categories.push({ id: category.id, name: category.name });
  }
}

const sourceFiles = readdirSync(path.join(ROOT, 'sources'))
  .filter((name) => name.endsWith('.json'))
  .sort();
const characters = [];
const seenCharacters = new Set();
const seenFigures = new Set();
const seenModels = new Set();

for (const filename of sourceFiles) {
  const source = JSON.parse(readFileSync(path.join(ROOT, 'sources', filename), 'utf8'));
  const character = structuredClone(source.character);
  if (!character?.id) throw new Error(`${filename}: 缺少 character.id`);
  if (seenCharacters.has(character.id)) throw new Error(`人物 id 重复：${character.id}`);
  seenCharacters.add(character.id);
  if (character.category !== undefined && !categoryIds.has(character.category)) {
    throw new Error(`${filename}: 人物 ${character.id} 引用了不存在的大类：${character.category}`);
  }

  if (character.cover) {
    const coverPath = character.cover;
    const asset = registerAsset(coverPath, `${character.id}-cover${path.extname(coverPath)}`);
    character.cover = asset.url;
    character.coverMirrors = fileMirrors(coverPath);
  }
  if (character.poster) {
    const posterPath = character.poster;
    const asset = registerAsset(posterPath, `${character.id}-poster${path.extname(posterPath)}`);
    character.poster = asset.url;
    character.posterMirrors = fileMirrors(posterPath);
  }

  for (const model of character.models || []) {
    const modelKey = `${character.id}/${model.id}`;
    if (!model?.id) throw new Error(`${filename}: 缺少 model.id`);
    if (seenModels.has(modelKey)) throw new Error(`模型 id 重复：${modelKey}`);
    seenModels.add(modelKey);
    const figure = model.figure;
    if (!figure) throw new Error(`${modelKey}: 缺少 figure`);
    if (seenFigures.has(figure.id)) throw new Error(`figure.id 重复：${figure.id}`);
    seenFigures.add(figure.id);
    const packPath = figure.pack;
    const pack = urlForAsset(packPath, figure.archiveAsset || path.basename(packPath));
    if (assetMap.has(pack.assetName)) throw new Error(`资产名重复：${pack.assetName}`);
    assetMap.set(pack.assetName, pack);
    for (const mirror of figure.mirrors || []) {
      if (typeof mirror !== 'string' || !/^https?:\/\//.test(mirror)) throw new Error(`${modelKey}: 镜像地址无效`);
    }
    const mirrors = [...new Set([...fileMirrors(packPath), ...(figure.mirrors || [])])];
    const archivedFigure = {
      id: figure.id,
      version: figure.version,
      archive: pack.url,
      mirrors,
      sha256: pack.sha256,
      bytes: pack.bytes,
      changelog: figure.changelog || [],
      author: figure.author,
      source: figure.source,
      license: figure.license,
      credits: figure.credits || [],
      ...(figure.name ? { name: figure.name } : {}),
      ...(figure.description ? { description: figure.description } : {}),
    };
    const branches = (model.branches || []).map((branch) => {
      const preview = branch.preview
        ? registerAsset(branch.preview, `${figure.id}-${branch.id}-preview${path.extname(branch.preview)}`).url
        : undefined;
      return {
        id: branch.id,
        name: branch.name,
        ...(branch.description ? { description: branch.description } : {}),
        ...(preview ? { preview, previewMirrors: fileMirrors(branch.preview) } : {}),
        ...(branch.axis ? { axis: branch.axis } : {}),
        ...(branch.option ? { option: branch.option } : {}),
      };
    });
    model.figure = archivedFigure;
    model.branches = branches;
  }
  characters.push(character);
}

const catalog = {
  schema: 1,
  title: '2D 形象模型拓展库',
  updatedAt: release.catalogUpdatedAt || new Date().toISOString(),
  ...(categories.length ? { categories } : {}),
  characters,
};

const catalogPath = path.join(ROOT, 'catalog.json');
writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');

const assets = [
  { assetName: 'catalog.json', path: 'catalog.json', bytes: statSync(catalogPath).size, sha256: sha256(catalogPath) },
  ...[...assetMap.values()].map((asset) => ({
    assetName: asset.assetName,
    path: path.relative(ROOT, asset.full).replaceAll('\\', '/'),
    bytes: asset.bytes,
    sha256: asset.sha256,
  })),
].sort((a, b) => a.assetName.localeCompare(b.assetName));
writeFileSync(path.join(ROOT, 'release-assets.json'), `${JSON.stringify({
  repository,
  releaseTag: tag,
  baseUrl,
  catalogUrl: `${baseUrl}catalog.json`,
  assets,
}, null, 2)}\n`, 'utf8');

console.log(`catalog.json 已生成：${characters.length} 个人物，${characters.reduce((n, c) => n + (c.models?.length || 0), 0)} 个主包。`);
console.log(`发布仓库：${repository}，标签：${tag}`);
console.log(`发布资产 ${assets.length} 个，明细见 release-assets.json。`);
console.log(`最新模型目录地址：https://github.com/${repository}/releases/latest/download/catalog.json`);
