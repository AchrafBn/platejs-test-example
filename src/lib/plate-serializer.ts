/**
 * Serialize Plate editor nodes to HTML string
 */

interface PlateNode {
    type?: string;
    children?: PlateNode[];
    text?: string;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    strikethrough?: boolean;
    code?: boolean;
    superscript?: boolean;
    subscript?: boolean;
    highlight?: boolean;
    kbd?: boolean;
    lang?: string;
    url?: string;
    href?: string;
    src?: string;
    alt?: string;
    target?: string;
    variant?: string;
    value?: string;
    date?: string;
    texExpression?: string;
    color?: string;
    backgroundColor?: string;
    fontSize?: string;
    listStyleType?: string;
    indent?: number;
    [key: string]: unknown;
}/**
 * Escape HTML special characters
 */
function escapeHtml(text: string): string {
    const htmlEscapes: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
    };
    return text.replace(/[&<>"']/g, (char) => htmlEscapes[char]);
}

/**
 * Build inline styles from node properties
 */
function buildInlineStyles(node: PlateNode): string {
    const styles: string[] = [];

    if (node.color) {
        styles.push(`color: ${ node.color }`);
    }
    if (node.backgroundColor) {
        styles.push(`background-color: ${ node.backgroundColor }`);
    }
    if (node.fontSize) {
        styles.push(`font-size: ${ node.fontSize }`);
    }

    return styles.length > 0 ? ` style="${ styles.join('; ') }"` : '';
}

/**
 * Serialize text node with formatting marks
 */
function serializeTextNode(node: PlateNode): string {
    if (!('text' in node)) return '';

    let html = escapeHtml(node.text || '');

    // Apply formatting marks in the correct order
    if (node.code) {
        html = `<code>${ html }</code>`;
    }
    if (node.bold) {
        html = `<strong>${ html }</strong>`;
    }
    if (node.italic) {
        html = `<em>${ html }</em>`;
    }
    if (node.underline) {
        html = `<u>${ html }</u>`;
    }
    if (node.strikethrough) {
        html = `<s>${ html }</s>`;
    }
    if (node.superscript) {
        html = `<sup>${ html }</sup>`;
    }
    if (node.subscript) {
        html = `<sub>${ html }</sub>`;
    }
    if (node.highlight) {
        html = `<mark>${ html }</mark>`;
    }
    if (node.kbd) {
        html = `<kbd>${ html }</kbd>`;
    }

    // Apply inline styles (color, backgroundColor, fontSize)
    const styles = buildInlineStyles(node);
    if (styles) {
        html = `<span${ styles }>${ html }</span>`;
    }

    return html;
}

/**
 * Serialize children nodes
 */
function serializeChildren(children: PlateNode[]): string {
    return children.map((child) => serializeNode(child)).join('');
}

/**
 * Serialize a single Plate node to HTML
 */
function serializeNode(node: PlateNode): string {
    // Handle text nodes
    if ('text' in node) {
        return serializeTextNode(node);
    }

    // Handle element nodes with children
    if (!node.children) return '';

    const children = serializeChildren(node.children);
    const styles = buildInlineStyles(node);

    // Map Plate node types to HTML tags
    switch (node.type) {
        // Headings
        case 'h1':
            return `<h1${ styles }>${ children }</h1>`;
        case 'h2':
            return `<h2${ styles }>${ children }</h2>`;
        case 'h3':
            return `<h3${ styles }>${ children }</h3>`;
        case 'h4':
            return `<h4${ styles }>${ children }</h4>`;
        case 'h5':
            return `<h5${ styles }>${ children }</h5>`;
        case 'h6':
            return `<h6${ styles }>${ children }</h6>`;

        // Paragraph
        case 'p': {
            // Check if this is a list item based on listStyleType
            if (node.listStyleType === 'decimal') {
                // This is a numbered list item
                return `<li${ styles }>${ children }</li>`;
            } else if (node.listStyleType === 'disc') {
                // This is a bulleted list item
                return `<li${ styles }>${ children }</li>`;
            } else {
                // Regular paragraph
                return `<p${ styles }>${ children }</p>`;
            }
        }

        // Blockquote
        case 'blockquote':
            return `<blockquote${ styles }>${ children }</blockquote>`;

        // Code block
        case 'code_block': {
            const language = node.lang || '';
            return `<pre><code${ language ? ` class="language-${ language }"` : '' }>${ children }</code></pre>`;
        }

        // Lists
        case 'ul':
        case 'bulleted-list': {
            const listStyle = node.listStyleType === 'disc' ? ' style="list-style-type: disc"' : '';
            return `<ul${ listStyle }${ styles }>${ children }</ul>`;
        }
        case 'ol':
        case 'numbered-list': {
            const listStyle = node.listStyleType === 'decimal' ? ' style="list-style-type: decimal"' : '';
            return `<ol${ listStyle }${ styles }>${ children }</ol>`;
        }
        case 'li':
        case 'list-item':
            return `<li${ styles }>${ children }</li>`;

        // Link
        case 'a':
        case 'link': {
            const href = node.url || node.href || '#';
            const target = node.target ? ` target="${ node.target }"` : '';
            return `<a href="${ escapeHtml(href) }"${ target }>${ children }</a>`;
        }

        // Horizontal rule
        case 'hr':
        case 'thematic_break':
            return '<hr />';

        // Table elements
        case 'table':
            return `<table>${ children }</table>`;
        case 'tr':
        case 'table_row':
            return `<tr>${ children }</tr>`;
        case 'td':
        case 'table_cell':
            return `<td>${ children }</td>`;
        case 'th':
        case 'table_header':
            return `<th>${ children }</th>`;
        case 'thead':
            return `<thead>${ children }</thead>`;
        case 'tbody':
            return `<tbody>${ children }</tbody>`;

        // Image
        case 'img':
        case 'image': {
            const src = node.url || node.src || '';
            const alt = node.alt || '';
            return `<img src="${ escapeHtml(src) }" alt="${ escapeHtml(alt) }" />`;
        }

        // Media
        case 'video': {
            const videoSrc = node.url || node.src || '';
            return `<video src="${ escapeHtml(videoSrc) }" controls></video>`;
        }
        case 'audio': {
            const audioSrc = node.url || node.src || '';
            return `<audio src="${ escapeHtml(audioSrc) }" controls></audio>`;
        }

        // Callout
        case 'callout': {
            const variant = node.variant || 'info';
            return `<div class="callout callout-${ variant }">${ children }</div>`;
        }

        // Column layout
        case 'column_group':
            return `<div class="column-group">${ children }</div>`;
        case 'column':
            return `<div class="column">${ children }</div>`;

        // Mention
        case 'mention': {
            const value = node.value || '';
            return `<span class="mention">@${ escapeHtml(value) }</span>`;
        }

        // Emoji
        case 'emoji':
            return node.value || '';

        // Date
        case 'date': {
            const date = node.date || '';
            return `<time datetime="${ escapeHtml(date) }">${ escapeHtml(date) }</time>`;
        }

        // Equation
        case 'equation': {
            const equation = node.texExpression || node.value || '';
            return `<span class="equation">${ escapeHtml(equation) }</span>`;
        }

        // Default: return children wrapped in div or just children
        default:
            // If it has a type but we don't recognize it, wrap in div with class
            if (node.type) {
                return `<div class="node-${ node.type }">${ children }</div>`;
            }
            return children;
    }
}

/**
 * Group consecutive list items and wrap them in ul/ol tags
 */
function groupListItems(nodes: PlateNode[]): Array<PlateNode | { type: 'ul' | 'ol', children: PlateNode[] }> {
    const result: Array<PlateNode | { type: 'ul' | 'ol', children: PlateNode[] }> = [];
    let currentList: { type: 'ul' | 'ol', children: PlateNode[] } | null = null;

    for (const node of nodes) {
        // Check if this is a list item (p with listStyleType)
        if (node.type === 'p' && node.listStyleType) {
            const listType = node.listStyleType === 'decimal' ? 'ol' : 'ul';

            // If we're already in a list of the same type, add to it
            if (currentList && currentList.type === listType) {
                currentList.children.push(node);
            } else {
                // Start a new list
                if (currentList) {
                    result.push(currentList);
                }
                currentList = { type: listType, children: [node] };
            }
        } else {
            // Not a list item, close any open list
            if (currentList) {
                result.push(currentList);
                currentList = null;
            }
            result.push(node);
        }
    }

    // Don't forget to add the last list if there is one
    if (currentList) {
        result.push(currentList);
    }

    return result;
}

/**
 * Serialize Plate nodes array to HTML string
 * 
 * @param nodes - Array of Plate nodes from the editor
 * @param options - Serialization options
 * @returns HTML string
 * 
 * @example
 * ```typescript
 * const nodes = [
 *   {type: 'h1', children: [{text: 'Hello World'}]},
 *   {type: 'p', children: [{text: 'This is a paragraph.'}]}
 * ];
 * const html = serializePlateToHtml(nodes);
 * console.log(html); // "<h1>Hello World</h1><p>This is a paragraph.</p>"
 * ```
 */
export function serializePlateToHtml(
    nodes: PlateNode[],
    options: {
        pretty?: boolean;
        wrapper?: boolean;
    } = {}
): string {
    const {pretty = false, wrapper = false} = options;

    // Group consecutive list items into ul/ol containers
    const groupedNodes = groupListItems(nodes);

    let html = groupedNodes.map((node) => serializeNode(node)).join('');

    if (wrapper) {
        html = `<div class="plate-content">${ html }</div>`;
    }

    if (pretty) {
        // Basic prettification (for simple cases)
        html = html
            .replace(/<\/(h[1-6]|p|blockquote|li|div)>/g, '</$1>\n')
            .replace(/<(ul|ol|table)>/g, '<$1>\n')
            .replace(/<\/(ul|ol|table)>/g, '\n</$1>\n');
    }

    return html;
}

