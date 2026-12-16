define(['marionette',
    'backbone',
    'modules/shipment/collections/containerhistory',
    'modules/shipment/collections/containerproposals',
    'collections/containers',

    'views/form',
    'views/table',
    'utils/table',
    'utils/editable',
    'templates/shipment/registeredcontainer.html',
    'jquery',
    'jquery.mp',
    ], function(Marionette,
    Backbone,
    ContainerHistory,
    ContainerProposals,
    Containers,

    FormView,
    TableView,
    table,
    Editable, template, $){


    var ProposalView = Marionette.ItemView.extend({
        tagName: 'li',
        // template: _.template('<%-PROPOSAL%>'),
        template: _.template('<%-PROPOSAL%> <% if (STAFF) { %><span class="r"><a class="button button-notext delete" href="#"><i class="fa fa-times"></i> <span>Delete</span></a></span><% } %>'),
        
        templateHelpers: function () {
            return { STAFF: app.staff }
        },

        events: {
            'click a.delete': 'deleteProposal',
        },
        
        deleteProposal: function(e) {
            this.model.destroy()
        },
    })


    var ProposalsView = Marionette.CollectionView.extend({
        tagName: 'ul',
        className: 'visits clearfix',
        childView: ProposalView,
    })

    var ClickableRow = table.ClickableRow.extend({
        event: 'container:show',
        argument: 'CONTAINERID',
        cookie: true,
    })

            
    return Marionette.LayoutView.extend({
        className: 'content',
        template: template,

        regions: {
            hist: '.history',
            prs: '.proposals',
            con: '.conts',
            props: '.props',
        },

        templateHelpers: function () {
            return { STAFF: app.staff }
        },

        initialize: function(options) {
            Backbone.Validation.bind(this)

            this.history = new ContainerHistory()


            var columns = [
                { name: 'BLTIMESTAMP', label: 'Date', cell: 'string', editable: false },
                { name: 'STATUS', label: 'Status', cell: 'string', editable: false },
                { name: 'LOCATION', label: 'Location', cell: 'string', editable: false },
                { name: 'BEAMLINENAME', label: 'Beamline', cell: 'string', editable: false },
            ]
        
            this.histtable = new TableView({ collection: this.history, 
                columns: columns, tableClass: 'history', loading: true, 
                backgrid: { emptyText: 'No history found' }
            })

            this.containers = new Containers()
            this.containers.queryParams.CONTAINERREGISTRYID = this.model.get('CONTAINERREGISTRYID')
            this.containers.queryParams.all = 1
            this.containers.fetch().done(this.getHistory.bind(this))

            var columns2 = [
                // { label: 'Name', cell: table.TemplateCell, editable: false, template: '<a href="/containers/cid/<%-CONTAINERID%>"><%-NAME%></a>' },
                { name: 'NAME', label: 'Name', cell: 'string', editable: false },
                { name: 'BLTIMESTAMP', label: 'Created', cell: 'string', editable: false },
                { name: 'CONTAINERSTATUS', label: 'Status', cell: 'string', editable: false },
                // { name: 'DEWAR', label: 'Dewar', cell: 'string', editable: false },
                { label: 'Shipment', cell: table.TemplateCell, editable: false, template: '<a href="/shipments/sid/<%-SHIPPINGID%>"><%-SHIPMENT%></a>' },
                { name: 'DCCOUNT', label: '# DCs', cell: 'string', editable: false },
                { name: 'DCVISITS', label: 'Visits', cell: 'string', editable: false },
                { name: 'DCDATES', label: 'Dates', cell: 'string', editable: false },
            ]
        
            if (app.mobile()) {
                _.each([4,6], function(v) {
                    columns2[v].renderable = false
                })
            }
        
            this.conttable = new TableView({ collection: this.containers, 
                columns: columns2, tableClass: 'containers', loading: true,
                backgrid: { row: ClickableRow, emptyText: 'No containers found' }
            })

            this.proposals = new ContainerProposals()
            this.proposals.queryParams.CONTAINERREGISTRYID = this.model.get('CONTAINERREGISTRYID')
            this.proposals.fetch()

        },


        getHistory: function() {
            this.history.queryParams.CONTAINERREGISTRYID = this.model.get('CONTAINERREGISTRYID')
            this.history.queryParams.all = 1
            this.history.fetch()
        },


        onRender: function() {  
            this.hist.show(this.histtable)
            this.con.show(this.conttable)
            this.props.show(new ProposalsView({ collection: this.proposals }))
            if (app.staff) {
                var edit = new Editable({ model: this.model, el: this.$el })
                edit.create('COMMENTS', 'text');
            }
        },
        
    })

})
