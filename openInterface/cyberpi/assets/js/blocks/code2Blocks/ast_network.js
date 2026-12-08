import utils from '/openInterface/interfaces/assets/js/code2blocks/python/utils/utils.js';


// ========== WIFI CONNECTION BLOCKS ==========


utils.prototypeBlocks['cyberpi.wifi.connect'] = function (type, identifier, values, mutations, statementsNode, statement) {
    const defaultSSID = { type: 'string', text: 'MyWiFi' };
    const defaultPassword = { type: 'string', text: 'password' };
    
    const ssidArg = (statementsNode && statementsNode[0]) ? statementsNode[0] : defaultSSID;
    const passwordArg = (statementsNode && statementsNode[1]) ? statementsNode[1] : defaultPassword;
    
    return {
        type: 'cyberpi_wifi_connect',
        fields: {},
        values: {
            SSID: null,
            PASSWORD: null
        },
        mutations: null,
        statementsNode: {
            SSID: ssidArg,
            PASSWORD: passwordArg
        },
        statement: null
    };
};

utils.prototypeBlocks['cyberpi.wifi.is_connect'] = function (type, identifier, values, mutations, statementsNode, statement) {
    return {
        type: 'cyberpi_wifi_is_connect',
        fields: {},
        values: {},
        mutations: null,
        statementsNode: {},
        statement: null
    };
};


utils.prototypeBlocks['cyberpi.wifi.disconnect'] = function (type, identifier, values, mutations, statementsNode, statement) {
    return {
        type: 'cyberpi_wifi_disconnect',
        fields: {
            ACTION: 'disconnect'
        },
        values: {},
        mutations: null,
        statementsNode: {},
        statement: null
    };
};

utils.prototypeBlocks['cyberpi.wifi.reconnect'] = function (type, identifier, values, mutations, statementsNode, statement) {
    return {
        type: 'cyberpi_wifi_disconnect',
        fields: {
            ACTION: 'reconnect'
        },
        values: {},
        mutations: null,
        statementsNode: {},
        statement: null
    };
};

// ========== LAN BROADCAST BLOCKS ==========

/**
 * Arguments of a broadcast call, positional or named like in the board firmware: (message, val).
 * @param {Array} statementsNode
 * @returns {{message: object|undefined, val: object|undefined}}
 */
const getBroadcastArguments = function (statementsNode) {
    const nodes = statementsNode || [];
    const [message, val] = nodes.filter((node) => node.type !== 'keyword_argument');
    const args = { message, val };
    for (const node of nodes) {
        const { key, value } = utils.extractKeyWordArgument(node);
        if (key) args[key.text] = value;
    }
    return args;
};

// mesh_broadcast and wifi_broadcast are the same functions on the board
for (const module of ['wifi_broadcast', 'mesh_broadcast']) {
    utils.prototypeBlocks['cyberpi.' + module + '.set'] = function (type, identifier, values, mutations, statementsNode, statement) {
        const args = getBroadcastArguments(statementsNode);
        return {
            type: 'cyberpi_wifi_broadcast_set',
            fields: {},
            values: {
                MESSAGE_NAME: null,
                VALUE: null
            },
            mutations: null,
            statementsNode: {
                MESSAGE_NAME: args.message || { type: 'string', text: 'message1' },
                VALUE: args.val || { type: 'integer', text: '0', children: [] }
            },
            statement: null
        };
    };

    utils.prototypeBlocks['cyberpi.' + module + '.get'] = function (type, identifier, values, mutations, statementsNode, statement) {
        return {
            type: 'cyberpi_wifi_broadcast_get',
            fields: {},
            values: {
                MESSAGE_NAME: null
            },
            mutations: null,
            statementsNode: {
                MESSAGE_NAME: getBroadcastArguments(statementsNode).message || { type: 'string', text: 'message1' }
            },
            statement: null
        };
    };
}

// Initialization generated again by the "get" block
utils.prototypeBlocks['cyberpi.mesh.start_with_mode'] = () => '';
