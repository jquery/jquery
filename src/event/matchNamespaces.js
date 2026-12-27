// Check if all sorted target namespaces appear in a sorted dot-delimited
// handler namespace string in linear time without constructing a RegExp.
export function matchNamespaces( handleNamespace, namespaces ) {
	var i = 0,
		j = 0,
		parts;

	if ( typeof handleNamespace !== "string" || !handleNamespace ) {
		return false;
	}

	parts = handleNamespace.split( "." );

	while ( i < namespaces.length && j < parts.length ) {
		if ( namespaces[ i ] === parts[ j ] ) {
			i++;
		}
		j++;
	}

	return i === namespaces.length;
}
